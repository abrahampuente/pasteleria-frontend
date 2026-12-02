// ============================================
// DetalleProductoPage.jsx
// ============================================
import React, { useState, useEffect } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { getProductoById, formatearPrecio } from './productos.js';
import { agregarAlCarrito } from './carrito.js';
import { Header, Footer } from './Header.jsx';

export const DetalleProductoPage = () => {
  const [producto, setProducto] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [cargando, setCargando] = useState(true);

  // El id puede venir como /producto/TC001 o como ?id=TC001
  const params = useParams();
  const [searchParams] = useSearchParams();
  const idProducto = params.id || searchParams.get('id');

  // GET /api/productos/{id}
  useEffect(() => {
    if (!idProducto) {
      setCargando(false);
      return;
    }
    getProductoById(idProducto)
      .then(setProducto)
      .catch(() => setProducto(null))
      .finally(() => setCargando(false));
  }, [idProducto]);

  const handleAgregarAlCarrito = () => {
    if (producto) {
      agregarAlCarrito(producto, mensaje);
      alert(`Se agregó ${producto.nombre} al carrito.`);
    }
  };

  return (
    <>
      <Header />

      {/* Contenido principal del detalle del producto */}
      <main>
        <section className="catalogo" id="detalle-producto">
          {cargando ? (
            <p>Cargando producto...</p>
          ) : !producto ? (
            <p>No encontramos ese producto.</p>
          ) : (
            <>
              <div className="emoji-producto" style={{ fontSize: '6rem' }}>
                {producto.emoji}
              </div>
              <h1>{producto.nombre}</h1>
              <p className="precio">{formatearPrecio(producto.precio)}</p>
              <p>{producto.descripcion}</p>

              <div className="campo">
                <label htmlFor="mensaje-personalizado">
                  Mensaje para la torta (opcional)
                </label>
                <input
                  type="text"
                  id="mensaje-personalizado"
                  maxLength={60}
                  placeholder="Ej: Feliz cumpleaños Camila"
                  value={mensaje}
                  onChange={(e) => setMensaje(e.target.value)}
                />
              </div>

              <button
                className="btn"
                id="btn-agregar-carrito"
                onClick={handleAgregarAlCarrito}
              >
                Añadir al carrito
              </button>
            </>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
};
