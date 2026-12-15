import { useContext } from "react";
import { ToastContext } from "../context/ToastContext.js";

// toast.success("..."), toast.error("..."), toast.warning("...")
export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast debe usarse dentro de <ToastProvider>");
  }
  return context;
}
