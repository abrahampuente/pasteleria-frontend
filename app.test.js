// app.test.js
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { validarLogin, validarRegistro } from './validaciones.js';
import { getProductos, createProducto, deleteProducto, updateProducto } from './productos.js';
import { calcularTotal, agregarAlCarrito, obtenerCarrito, vaciarCarrito } from './carrito.js';
import { carritoAPedido } from './pedidos.js';
import { guardarSesion, obtenerSesion, tokenExpirado } from './sesion.js';
import { apiFetch, API_URL } from './api.js';
import { validarProducto } from './AdminProductosPage.jsx';

// Crea un JWT falso (sin firma válida) que vence en "segundos" desde ahora
function crearTokenFalso(segundos) {
  const payload = { sub: 'test@gmail.com', rol: 'CLIENTE', exp: Math.floor(Date.now() / 1000) + segundos };
  return `x.${btoa(JSON.stringify(payload))}.firma`;
}

// Crea una respuesta falsa de fetch
function respuesta(status, datos) {
  return { ok: status >= 200 && status < 300, status, json: async () => datos };
}

beforeEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe('Pruebas Unitarias - Pastelería Mil Sabores', () => {

  // ==========================================
  // 1. MÓDULO DE VALIDACIONES
  // ==========================================
  describe('Validaciones de Formularios', () => {
    it('Debe rechazar un inicio de sesión con correo con formato incorrecto', () => {
      const resultado = validarLogin('correoInvalido', '123456');
      expect(resultado.esValido).toBe(false);
      expect(resultado.errores.correo).toBeDefined();
    });

    it('Debe permitir inicio de sesión con credenciales válidas', () => {
      const resultado = validarLogin('estudiante@duoc.cl', '123456');
      expect(resultado.esValido).toBe(true);
    });

    it('Debe detectar cuando las contraseñas no coinciden en el registro', () => {
      const resultado = validarRegistro({
        nombre: 'Carlos Pérez',
        correo: 'carlos@duocuc.cl',
        clave: 'Clave123',
        confirmarClave: 'Diferente123',
        fechaNacimiento: '2000-01-01',
      });
      expect(resultado.esValido).toBe(false);
      expect(resultado.errores.confirmarClave).toBeDefined();
    });

    it('Debe rechazar un producto sin nombre y con precio 0', () => {
      const errores = validarProducto({ id: 'X1', nombre: '', categoria: 'Tortas', precio: 0 });
      expect(errores.nombre).toBeDefined();
      expect(errores.precio).toBeDefined();
    });
  });

  // ==========================================
  // 2. SERVICIO DE PRODUCTOS (CRUD contra la API)
  // ==========================================
  describe('CRUD de Productos (API REST)', () => {
    it('READ: hace GET a /productos', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, [{ id: 'TC001' }]));
      const productos = await getProductos();
      expect(productos.length).toBe(1);
      expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/productos`);
      expect(fetchMock.mock.calls[0][1].method).toBe('GET');
    });

    it('CREATE: hace POST con el producto en el cuerpo', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(201, { id: 'P1' }));
      await createProducto({ id: 'P1', nombre: 'Torta', precio: 1000 });
      const opciones = fetchMock.mock.calls[0][1];
      expect(opciones.method).toBe('POST');
      expect(JSON.parse(opciones.body).nombre).toBe('Torta');
    });

    it('UPDATE: hace PUT a /productos/{id}', async () => {
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, { id: 'P1' }));
      await updateProducto('P1', { nombre: 'Nueva' });
      expect(fetchMock.mock.calls[0][0]).toBe(`${API_URL}/productos/P1`);
      expect(fetchMock.mock.calls[0][1].method).toBe('PUT');
    });

    it('DELETE: hace DELETE y acepta respuesta 204', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(204, null));
      await expect(deleteProducto('P1')).resolves.toBeNull();
    });

    it('Muestra el mensaje de error que envía el backend', async () => {
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(403, { mensaje: 'Acceso denegado' }));
      await expect(deleteProducto('P1')).rejects.toThrow('Acceso denegado');
    });
  });

  // ==========================================
  // 3. SESIÓN Y JWT
  // ==========================================
  describe('Gestión de sesión con JWT', () => {
    it('Detecta si un token está vencido o vigente', () => {
      expect(tokenExpirado(crearTokenFalso(-60))).toBe(true);
      expect(tokenExpirado(crearTokenFalso(3600))).toBe(false);
      expect(tokenExpirado('basura')).toBe(true);
    });

    it('La sesión se guarda en localStorage (sobrevive a recargas)', () => {
      guardarSesion({ token: 'a', refreshToken: 'b', usuario: { nombre: 'Ana', rol: 'CLIENTE' } });
      expect(obtenerSesion().usuario.nombre).toBe('Ana');
    });

    it('Envía el token en el header Authorization', async () => {
      guardarSesion({ token: 'TOKEN123', refreshToken: 'R', usuario: {} });
      const fetchMock = vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(200, {}));
      await apiFetch('/auth/me');
      expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe('Bearer TOKEN123');
    });

    it('Si el token venció (401), lo renueva con el refreshToken y reintenta', async () => {
      guardarSesion({ token: 'VIEJO', refreshToken: 'REFRESH', usuario: {} });
      const fetchMock = vi.spyOn(globalThis, 'fetch')
        .mockResolvedValueOnce(respuesta(401, {}))                                        // petición original
        .mockResolvedValueOnce(respuesta(200, { token: 'NUEVO', refreshToken: 'R2' }))   // /auth/refresh
        .mockResolvedValueOnce(respuesta(200, { ok: true }));                             // reintento
      const datos = await apiFetch('/pedidos/mis-pedidos');
      expect(datos.ok).toBe(true);
      expect(fetchMock.mock.calls[1][0]).toBe(`${API_URL}/auth/refresh`);
      expect(fetchMock.mock.calls[2][1].headers.Authorization).toBe('Bearer NUEVO');
      expect(obtenerSesion().token).toBe('NUEVO');
    });

    it('Si no se puede renovar, borra la sesión', async () => {
      guardarSesion({ token: 'VIEJO', refreshToken: 'VENCIDO', usuario: {} });
      vi.spyOn(globalThis, 'fetch').mockResolvedValue(respuesta(401, {}));
      await expect(apiFetch('/pedidos/mis-pedidos')).rejects.toThrow();
      expect(obtenerSesion()).toBeNull();
    });
  });

  // ==========================================
  // 4. MÓDULO DEL CARRITO DE COMPRAS
  // ==========================================
  describe('Carrito y pedidos', () => {
    it('Debe calcular correctamente el total acumulado', () => {
      const items = [
        { id: '1', nombre: 'Torta 1', precio: 10000, cantidad: 2 },
        { id: '2', nombre: 'Torta 2', precio: 5000, cantidad: 1 },
      ];
      expect(calcularTotal(items)).toBe(25000);
    });

    it('Agrega productos al carrito y luego lo vacía', () => {
      agregarAlCarrito({ id: 'TC001', nombre: 'Torta', precio: 1000, emoji: '🎂' }, '');
      agregarAlCarrito({ id: 'TC001', nombre: 'Torta', precio: 1000, emoji: '🎂' }, '');
      expect(obtenerCarrito()[0].cantidad).toBe(2);
      vaciarCarrito();
      expect(obtenerCarrito().length).toBe(0);
    });

    it('Convierte el carrito al formato de pedido del backend', () => {
      const pedido = carritoAPedido([{ id: 'TC001', nombre: 'Torta', precio: 1000, cantidad: 3, mensaje: 'Hola' }]);
      expect(pedido.items[0]).toEqual({ productoId: 'TC001', cantidad: 3, mensaje: 'Hola' });
    });
  });
});
