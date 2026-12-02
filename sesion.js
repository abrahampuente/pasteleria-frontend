// ============================================
// sesion.js
// Guarda y lee la sesión del usuario (tokens JWT y
// datos básicos) en localStorage, para que la sesión
// se mantenga aunque se recargue la página.
// ============================================

const CLAVE_SESION = "sesionMilSabores";

// Lee la sesión guardada. Devuelve null si no hay o si está corrupta.
export function obtenerSesion() {
  if (typeof window === "undefined") return null;
  try {
    const texto = localStorage.getItem(CLAVE_SESION);
    return texto ? JSON.parse(texto) : null;
  } catch {
    return null;
  }
}

// Guarda la sesión: { token, refreshToken, usuario }
export function guardarSesion(sesion) {
  localStorage.setItem(CLAVE_SESION, JSON.stringify(sesion));
}

// Borra la sesión (cerrar sesión)
export function borrarSesion() {
  localStorage.removeItem(CLAVE_SESION);
}

// Lee el contenido (payload) de un JWT sin verificar la firma.
// La firma SIEMPRE la verifica el backend; aquí solo lo usamos
// para saber cuándo vence el token.
export function decodificarToken(token) {
  try {
    const payload = token.split(".")[1];
    const base64 = payload.replace(/-/g, "+").replace(/_/g, "/");
    return JSON.parse(atob(base64));
  } catch {
    return null;
  }
}

// true si el token no existe, no se puede leer o ya venció
export function tokenExpirado(token) {
  const datos = token ? decodificarToken(token) : null;
  if (!datos || !datos.exp) return true;
  // exp viene en segundos; Date.now() en milisegundos
  return datos.exp * 1000 <= Date.now();
}
