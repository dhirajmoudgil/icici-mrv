import {
  signInWithEmailAndPassword,
  signOut,
  createUserWithEmailAndPassword,
  updatePassword,
  sendPasswordResetEmail,
} from 'firebase/auth';
import { auth } from './firebase';
import { setUserProfile, deleteUserProfile } from './db';
import { ROLES } from '../config/appConfig';

export async function loginUser(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  return cred.user;
}

export async function logoutUser() {
  await signOut(auth);
}

// Called by admin to create a new user
export async function createUser(email, password, name, role = ROLES.USER) {
  // We use a secondary auth instance trick: create user then immediately
  // re-sign the admin back in. Firebase doesn't support "silent" user creation
  // from the frontend without signing out. So we save the admin credential first.
  const adminUser = auth.currentUser;
  const adminEmail = adminUser.email;

  // Create the new user — this will sign out the admin temporarily
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  const newUid = cred.user.uid;

  // Save profile to Firestore
  await setUserProfile(newUid, { name, email, role, createdAt: new Date().toISOString() });

  // Sign the admin back in (admin must re-provide password — we store it in session for this)
  // Note: For production, use Firebase Admin SDK via Cloud Functions.
  // For this app we return the new user info and let the UI handle re-login.
  return { uid: newUid, email, name, role };
}

export async function resetUserPassword(email) {
  await sendPasswordResetEmail(auth, email);
}

export { auth };
