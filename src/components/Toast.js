import { useState, useCallback, useEffect } from 'react';

// ── useToast Hook ─────────────────────────────────────────────────
export function useToast() {
  const [toasts, setToasts] = useState([]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(prev => [...prev, { id, message, type }]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  return { toasts, showToast, removeToast };
}

// ── Toast Container ───────────────────────────────────────────────
export function Toast({ toasts, onRemove }) {
  return (
    <div className="toast-container">
      {toasts.map(t => (
        <ToastItem key={t.id} toast={t} onRemove={onRemove} />
      ))}
    </div>
  );
}

function ToastItem({ toast, onRemove }) {
  useEffect(() => {
    const timer = setTimeout(() => onRemove(toast.id), 3200);
    return () => clearTimeout(timer);
  }, [toast.id, onRemove]);

  const icon = { success: '✓', error: '✕', info: 'ℹ' }[toast.type] || 'ℹ';

  return (
    <div
      className={`toast ${toast.type}`}
      onClick={() => onRemove(toast.id)}
      style={{ cursor: 'pointer' }}
    >
      <span>{icon}</span>
      <span>{toast.message}</span>
    </div>
  );
}
