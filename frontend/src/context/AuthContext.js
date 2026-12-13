import { createContext } from "react";

// user session - filled in by <AuthProvider>, read it with useAuth()
export const AuthContext = createContext(null);
