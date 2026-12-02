// ============================================
// api.js
// Cliente HTTP para comunicarse con el backend
// Spring Boot (API REST). Agrega el token JWT a
// cada petición y lo renueva cuando vence.
// ============================================
import { obtenerSesion, guardarSesion, borrarSesion } from "./sesion.js";

// URL base del backend. Se puede cambiar con la variable VITE_API_URL (.env)
export const API_URL =
  (import.meta.env && import.meta.env.VITE_API_URL) || "http://localhost:8080/api";

// Intenta obtener un token nuevo usando el refreshToken guardado
async function renovarToken() {
  const sesion = obtenerSesion();
  if (!sesion || !sesion.refreshToken) return false;

  const respuesta = await fetch(`${API_URL}/auth/refresh`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ refreshToken: sesion.refreshToken }),
  });
  if (!respuesta.ok) return false;

  const datos = await respuesta.json();
  guardarSesion({ ...sesion, token: datos.token, refreshToken: datos.refreshToken });
  return true;
}

// Función principal para llamar a la API.
// ruta: por ejemplo "/productos"; opciones: { method, body }
export async function apiFetch(ruta, opciones = {}, reintento = true) {
  const sesion = obtenerSesion();
  const headers = { "Content-Type": "application/json" };
  if (sesion && sesion.token) {
    headers.Authorization = `Bearer ${sesion.token}`;
  }

  const respuesta = await fetch(`${API_URL}${ruta}`, {
    method: opciones.method || "GET",
    headers,
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
  });

  // 401 = token vencido o inválido: intentamos renovarlo una sola vez
  if (respuesta.status === 401 && sesion && reintento) {
    const renovado = await renovarToken();
    if (renovado) return apiFetch(ruta, opciones, false);

    // no se pudo renovar: cerramos la sesión y avisamos a la app
    borrarSesion();
    window.dispatchEvent(new Event("sesion-expirada"));
  }

  if (!respuesta.ok) {
    let mensaje = "Ocurrió un error al comunicarse con el servidor.";
    try {
      const datosError = await respuesta.json();
      if (datosError.mensaje) mensaje = datosError.mensaje;
    } catch {
      // la respuesta no traía JSON
    }
    const error = new Error(mensaje);
    error.status = respuesta.status;
    throw error;
  }

  // 204 No Content (por ejemplo, al eliminar) no trae cuerpo
  if (respuesta.status === 204) return null;
  return respuesta.json();
}
