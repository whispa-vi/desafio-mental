import { useCallback, useEffect, useMemo, useState } from "react";
import { AuthContext } from "./AuthContext.js";
import { authService } from "../api/services.js";
import { tokenStorage, setUnauthorizedHandler, ApiError } from "../api/client.js";

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // true while we restore the saved session on app load
  const [restoring, setRestoring] = useState(() => Boolean(tokenStorage.get()));

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // server returned 401 (expired/invalid token) -> log out
  useEffect(() => {
    setUnauthorizedHandler(logout);
  }, [logout]);

  // restore session: if there's a saved token, fetch the profile
  useEffect(() => {
    if (!tokenStorage.get()) return;
    authService
      .profile()
      .then(setUser)
      .catch(() => tokenStorage.clear())
      .finally(() => setRestoring(false));
  }, []);

  // requiredRole: the panel only allows ADMIN. wrong role = session isn't saved
  const login = useCallback(async (username, password, requiredRole) => {
    const { token, user: loggedUser } = await authService.login({ username, password });
    if (requiredRole && loggedUser.role !== requiredRole) {
      throw new ApiError(403, "Esta cuenta no tiene permisos de administrador.");
    }
    tokenStorage.set(token);
    setUser(loggedUser);
    return loggedUser;
  }, []);

  const register = useCallback((data) => authService.register(data), []);

  const value = useMemo(
    () => ({ user, restoring, isAdmin: user?.role === "ADMIN", login, register, logout }),
    [user, restoring, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
