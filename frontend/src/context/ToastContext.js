import { createContext } from "react";

// pop-up notifications - filled in by <ToastProvider>, use them with useToast()
export const ToastContext = createContext(null);
