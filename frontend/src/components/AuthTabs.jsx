import { NavLink } from "react-router-dom";

// Login / Sign up tabs above the auth forms
export default function AuthTabs() {
  return (
    <nav className="tabs" aria-label="Acceso">
      <NavLink to="/login">Ingresar</NavLink>
      <NavLink to="/registro">Registrarme</NavLink>
    </nav>
  );
}
