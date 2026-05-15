/**
 * db.js — Firestore abstraction layer
 * All DB operations go through here. Swap Firestore for anything else
 * by only changing this file — components stay untouched.
 */
import {
  doc, getDoc, setDoc, updateDoc, deleteDoc,
  collection, getDocs, addDoc, query, orderBy, onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { COLLECTIONS } from '../config/appConfig';

// ── User profile ───────────────────────────────────────────────────
export async function getUserProfile(uid) {
  const snap = await getDoc(doc(db, COLLECTIONS.USERS, uid));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
}

export async function setUserProfile(uid, data) {
  await setDoc(doc(db, COLLECTIONS.USERS, uid), data, { merge: true });
}

export async function getAllUsers() {
  const snap = await getDocs(collection(db, COLLECTIONS.USERS));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
}

export async function updateUserProfile(uid, data) {
  await updateDoc(doc(db, COLLECTIONS.USERS, uid), data);
}

export async function deleteUserProfile(uid) {
  await deleteDoc(doc(db, COLLECTIONS.USERS, uid));
}

// ── MRV Data (plant / water / solar / circular) ───────────────────
// Stored as a single shared document with arrays for each module
export async function getMrvData() {
  const snap = await getDoc(doc(db, COLLECTIONS.DATA, 'shared'));
  if (snap.exists()) return snap.data();
  return { plant: [], water: [], solar: [], circular: [] };
}

export async function saveMrvData(data) {
  await setDoc(doc(db, COLLECTIONS.DATA, 'shared'), {
    ...data,
    updatedAt: serverTimestamp(),
  });
}

// Real-time listener for MRV data
export function subscribeMrvData(callback) {
  return onSnapshot(doc(db, COLLECTIONS.DATA, 'shared'), (snap) => {
    if (snap.exists()) {
      callback(snap.data());
    } else {
      callback({ plant: [], water: [], solar: [], circular: [] });
    }
  });
}

// ── Formula constants (admin-editable) ────────────────────────────
export async function getFormulas() {
  const snap = await getDoc(doc(db, COLLECTIONS.FORMULAS, 'constants'));
  return snap.exists() ? snap.data() : null;
}

export async function saveFormulas(formulas) {
  await setDoc(doc(db, COLLECTIONS.FORMULAS, 'constants'), {
    ...formulas,
    updatedAt: serverTimestamp(),
  });
}

// Real-time listener for formulas
export function subscribeFormulas(callback) {
  return onSnapshot(doc(db, COLLECTIONS.FORMULAS, 'constants'), (snap) => {
    callback(snap.exists() ? snap.data() : null);
  });
}
