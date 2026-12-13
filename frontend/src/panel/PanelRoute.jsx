import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import Message from "../components/Message.jsx";

// everything under /panel is ADMIN only. no session or USER role -> panel login
// the real check is on the server anyway (401/403)
export default function PanelRoute() {
  const { user, isAdmin, restoring } = useAuth();
  const location = useLocation();

  if (restoring) {
    return <div className="panel-center"><Message type="cargando">Recuperando la sesión...</Message></div>;
  }
  if (!user || !isAdmin) {
    return <Navigate to="/panel/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}
