# Pastelería Mil Sabores — Frontend (React)

Tienda online de la Pastelería Mil Sabores hecha con **React + Vite**. Consume la API REST del backend en **Spring Boot** (repositorio `pasteleria-backend`), con autenticación **JWT** y roles **ADMIN** / **CLIENTE**.

## Cómo ejecutarlo

Requisitos: Node.js 18 o superior y el backend corriendo en `http://localhost:8080`.

```bash
npm install
npm run dev      # abre http://localhost:5173
npm test         # pruebas unitarias (Vitest)
npm run build    # versión de producción en /dist
```

Si el backend está en otra URL, copia `.env.example` a `.env` y cambia `VITE_API_URL`.

## Estructura

| Archivo | Para qué sirve |
|---|---|
| `src/api.js` | Cliente HTTP. Agrega `Authorization: Bearer <token>` a cada petición y, si el backend responde 401, renueva el token con el refresh token y reintenta. |
| `sesion.js` | Guarda/lee la sesión (token, refreshToken, usuario) en `localStorage` y revisa si un token venció. |
| `AuthContext.jsx` | Estado global de la sesión (`useAuth()`): login, registro, cerrar sesión, `esAdmin`. Al recargar la página recupera la sesión y la valida con `GET /auth/me`. |
| `RutaProtegida.jsx` | Protege rutas por sesión y por rol. Sin sesión → `/login`; sin el rol → `/acceso-denegado`. |
| `Header.jsx` | Encabezado común: muestra opciones según la sesión y el rol. |
| `productos.js`, `pedidos.js` | Servicios que llaman a los endpoints CRUD del backend. |
| `carrito.js` | Carrito en `localStorage` (no requiere sesión hasta el momento de pagar). |
| `*Page.jsx` | Páginas de la tienda. |

Todo el código fuente está en `src/`.

## Rutas y permisos

| Ruta | Quién puede entrar |
|---|---|
| `/`, `/productos`, `/producto/:id`, `/nosotros`, `/blogs`, `/contacto`, `/carrito`, `/login`, `/registro` | Todos |
| `/mis-pedidos` | Usuario con sesión (CLIENTE o ADMIN) |
| `/admin/productos`, `/admin/pedidos` | Solo ADMIN |

Además de ocultar los links y bloquear las rutas, **el backend valida el rol en cada endpoint**: aunque alguien manipule el frontend, la API rechaza la petición (403).

## Sesión

- Al iniciar sesión el backend entrega un **access token** (dura poco) y un **refresh token** (dura más).
- Se guardan en `localStorage`, por eso la sesión sigue activa al recargar la página.
- Al cargar la app se revisa que el refresh token no haya vencido y se valida el usuario con `GET /api/auth/me`.
- Si el access token vence, `api.js` lo renueva automáticamente con `POST /api/auth/refresh`. Si no se puede renovar, se cierra la sesión.
- Cerrar sesión en una pestaña la cierra en todas (evento `storage`).

## Contrato de la API (backend)

Base: `http://localhost:8080/api` — Documentación Swagger en `http://localhost:8080/swagger-ui.html`.

| Método | Endpoint | Rol | Cuerpo / respuesta |
|---|---|---|---|
| POST | `/auth/registro` | público | `{nombre, correo, clave, fechaNacimiento, codigo}` → `{token, refreshToken, usuario}` |
| POST | `/auth/login` | público | `{correo, clave}` → `{token, refreshToken, usuario}` |
| POST | `/auth/refresh` | público | `{refreshToken}` → `{token, refreshToken}` |
| GET | `/auth/me` | con sesión | → `usuario` |
| GET | `/productos` | público | → `[producto]` |
| GET | `/productos/{id}` | público | → `producto` |
| POST | `/productos` | ADMIN | `producto` → `producto` (201) |
| PUT | `/productos/{id}` | ADMIN | `producto` → `producto` |
| DELETE | `/productos/{id}` | ADMIN | → 204 |
| POST | `/pedidos` | con sesión | `{items:[{productoId, cantidad, mensaje}]}` → `pedido` (201) |
| GET | `/pedidos/mis-pedidos` | con sesión | → `[pedido]` |
| GET | `/pedidos` | ADMIN | → `[pedido]` |
| PUT | `/pedidos/{id}/estado` | ADMIN | `{estado}` → `pedido` |
| DELETE | `/pedidos/{id}` | ADMIN | → 204 |

Modelos:

- `usuario`: `{id, nombre, correo, rol: "ADMIN"|"CLIENTE", fechaNacimiento, descuento}` (descuento en %)
- `producto`: `{id: "TC001", categoria, nombre, precio, emoji, descripcion}`
- `pedido`: `{id, fecha, estado: "PENDIENTE"|"EN_PREPARACION"|"ENTREGADO"|"CANCELADO", total, nombreCliente, correoCliente, items: [{productoId, nombreProducto, cantidad, precioUnitario, mensaje}]}`
- Errores: `{mensaje: "texto"}` con el código HTTP correspondiente.
