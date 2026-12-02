// ============================================
// AuthContext.jsx
// Estado global de autenticación. Cualquier
// componente puede saber quién está logueado
// con useAuth().
// ============================================
import React, { createContext, useContext, useEffect, useState } from "react";
import { apiFetch } from "./api.js";
import { obtenerSesion, guardarSesion, borrarSesion, tokenExpirado } from "./sesion.js";

const AuthContext = createContext(null);

// Al cargar la página recuperamos la sesión guardada, siempre que el
// refreshToken siga vigente (si solo venció el token, api.js lo renueva).
function sesionInicial() {
  const sesion = obtenerSesion();
  if (!sesion) return null;
  if (tokenExpirado(sesion.refreshToken)) {
    borrarSesion();
    return null;
  }
  return sesion.usuario;
}

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(sesionInicial);

  useEffect(() => {
    // Si el backend avisa que la sesión expiró, limpiamos el estado
    const alExpirar = () => setUsuario(null);
    window.addEventListener("sesion-expirada", alExpirar);

    // Si se cierra sesión en otra pestaña, también se cierra aquí
    const alCambiarStorage = () => {
      const sesion = obtenerSesion();
      setUsuario(sesion ? sesion.usuario : null);
    };
    window.addEventListener("storage", alCambiarStorage);

    // Validamos con el backend que el token guardado siga siendo válido
    if (obtenerSesion()) {
      apiFetch("/auth/me")
        .then((datos) => {
          const sesion = obtenerSesion();
          if (sesion) guardarSesion({ ...sesion, usuario: datos });
          setUsuario(datos);
        })
        .catch((error) => {
          // solo cerramos sesión si el backend rechazó el token,
          // no si el servidor está apagado
          if (error.status === 401 || error.status === 403) cerrarSesion();
        });
    }

    return () => {
      window.removeEventListener("sesion-expirada", alExpirar);
      window.removeEventListener("storage", alCambiarStorage);
    };
  }, []);

  // Guarda la respuesta del login/registro: { token, refreshToken, usuario }
  const iniciarSesion = (respuesta) => {
    guardarSesion(respuesta);
    setUsuario(respuesta.usuario);
  };

  const login = async (correo, clave) => {
    const respuesta = await apiFetch("/auth/login", {
      method: "POST",
      body: { correo, clave },
    });
    iniciarSesion(respuesta);
    return respuesta.usuario;
  };

  const registrar = async (datos) => {
    const respuesta = await apiFetch("/auth/registro", { method: "POST", body: datos });
    iniciarSesion(respuesta);
    return respuesta.usuario;
  };

  const cerrarSesion = () => {
    borrarSesion();
    setUsuario(null);
  };

  const valor = {
    usuario,
    estaLogueado: usuario !== null,
    esAdmin: usuario !== null && usuario.rol === "ADMIN",
    login,
    registrar,
    cerrarSesion,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
