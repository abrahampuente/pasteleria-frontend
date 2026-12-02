// ============================================
// pedidos.js
// Servicio de pedidos: llama a /api/pedidos.
// ============================================
import { apiFetch } from "./api.js";

// Convierte los items del carrito al formato que espera el backend
export function carritoAPedido(carrito) {
  return {
    items: carrito.map((item) => ({
      productoId: item.id,
      cantidad: item.cantidad,
      mensaje: item.mensaje || "",
    })),
  };
}

// CREATE: crear un pedido con el carrito (usuario logueado)
export const crearPedido = (carrito) =>
  apiFetch("/pedidos", { method: "POST", body: carritoAPedido(carrito) });

// READ: pedidos del usuario logueado
export const getMisPedidos = () => apiFetch("/pedidos/mis-pedidos");

// READ: todos los pedidos (solo ADMIN)
export const getPedidos = () => apiFetch("/pedidos");

// UPDATE: cambiar estado de un pedido (solo ADMIN)
export const actualizarEstadoPedido = (id, estado) =>
  apiFetch(`/pedidos/${id}/estado`, { method: "PUT", body: { estado } });

// DELETE: eliminar un pedido (solo ADMIN)
export const deletePedido = (id) => apiFetch(`/pedidos/${id}`, { method: "DELETE" });

export const ESTADOS_PEDIDO = ["PENDIENTE", "EN_PREPARACION", "ENTREGADO", "CANCELADO"];
