// ============================================
// productos.js
// Servicio de productos: llama a los endpoints
// CRUD del backend (/api/productos).
// ============================================
import { apiFetch } from "./api.js";

// Función auxiliar para dar formato a los precios
export const formatearPrecio = (numero) => {
  return "$" + Number(numero || 0).toLocaleString("es-CL");
};

// READ: todos los productos (público)
export const getProductos = () => apiFetch("/productos");

// READ: un producto por su ID (público)
export const getProductoById = (id) => apiFetch(`/productos/${encodeURIComponent(id)}`);

// CREATE: crear producto (solo ADMIN)
export const createProducto = (producto) =>
  apiFetch("/productos", { method: "POST", body: producto });

// UPDATE: actualizar producto (solo ADMIN)
export const updateProducto = (id, producto) =>
  apiFetch(`/productos/${encodeURIComponent(id)}`, { method: "PUT", body: producto });

// DELETE: eliminar producto (solo ADMIN)
export const deleteProducto = (id) =>
  apiFetch(`/productos/${encodeURIComponent(id)}`, { method: "DELETE" });
