// ============================================
// RutaProtegida.jsx
// Envuelve las páginas que requieren sesión
// y/o un rol específico.
// Uso: <RutaProtegida roles={["ADMIN"]}><Pagina /></RutaProtegida>
// ============================================
import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";

export function RutaProtegida({ children, roles }) {
  const { usuario } = useAuth();
  const location = useLocation();

  // Sin sesión: lo mandamos al login y recordamos a dónde quería ir
  if (!usuario) {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }

  // Con sesión pero sin el rol necesario
  if (roles && !roles.includes(usuario.rol)) {
    return <Navigate to="/acceso-denegado" replace />;
  }

  return children;
}
