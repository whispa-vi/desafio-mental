import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ToastContext } from "../context/ToastContext.js";
import { setForbiddenHandler } from "../api/client.js";

const DURATION_MS = 4000; // how long a toast stays on screen
const MAX_TOASTS = 4;
const ICONS = { success: "✓", error: "✕", warning: "!" };

// non-intrusive notifications in a corner of the screen, they close by themselves
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const show = useCallback((type, message) => {
    const id = nextId.current++;
    setToasts((list) => {
      // same message already on screen -> don't repeat it
      if (list.some((t) => t.type === type && t.message === message)) return list;
      return [...list.slice(-(MAX_TOASTS - 1)), { id, type, message }];
    });
    setTimeout(() => dismiss(id), DURATION_MS);
  }, [dismiss]);

  const toast = useMemo(() => ({
    success: (message) => show("success", message),
    error: (message) => show("error", message),
    warning: (message) => show("warning", message),
  }), [show]);

  // server answered 403 (no permission) anywhere in the app -> error toast
  useEffect(() => {
    setForbiddenHandler((message) => toast.error(message));
  }, [toast]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {createPortal(
        <div className="toasts" aria-live="polite">
          {toasts.map((t) => (
            <div key={t.id} className={`toast ${t.type}`} role={t.type === "error" ? "alert" : "status"}>
              <span className="toast-icono" aria-hidden="true">{ICONS[t.type]}</span>
              <span className="toast-texto">{t.message}</span>
              <button type="button" className="toast-cerrar" onClick={() => dismiss(t.id)} aria-label="Cerrar notificación">×</button>
            </div>
          ))}
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}
