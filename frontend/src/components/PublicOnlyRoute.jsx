import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import Message from "./Message.jsx";

// login/register - if already logged in, go to the menu
export default function PublicOnlyRoute() {
  const { user, restoring } = useAuth();
  if (restoring) {
    return <Message type="cargando">Recuperando la sesión...</Message>;
  }
  return user ? <Navigate to="/" replace /> : <Outlet />;
}
