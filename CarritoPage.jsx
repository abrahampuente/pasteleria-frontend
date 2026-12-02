// ============================================
// CarritoPage.jsx
// ============================================
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { obtenerCarrito, cambiarCantidad, quitarDelCarrito, calcularTotal, vaciarCarrito } from './carrito.js';
import { formatearPrecio } from './productos.js';
import { crearPedido } from './pedidos.js';
import { useAuth } from './AuthContext.jsx';
import { Header, Footer } from './Header.jsx';

export const CarritoPage = () => {
  const [items, setItems] = useState([]);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');
  const { usuario } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setItems(obtenerCarrito());
  }, []);

  const handleCambiarCantidad = (index, delta) => {
    const nuevoCarrito = cambiarCantidad(index, delta);
    setItems([...nuevoCarrito]);
  };

  const handleQuitar = (index) => {
    const nuevoCarrito = quitarDelCarrito(index);
    setItems([...nuevoCarrito]);
  };

  // Para pagar hay que tener sesión: el pedido se envía al backend (POST /api/pedidos)
  const handlePagar = async () => {
    if (!usuario) {
      navigate('/login', { state: { desde: '/carrito' } });
      return;
    }
    setEnviando(true);
    setError('');
    try {
      const pedido = await crearPedido(items);
      vaciarCarrito();
      setItems([]);
      alert(`¡Gracias por tu compra! Pedido N° ${pedido.id} por ${formatearPrecio(pedido.total)}.`);
      navigate('/mis-pedidos');
    } catch (err) {
      setError(err.message);
    } finally {
      setEnviando(false);
    }
  };

  const subtotal = calcularTotal(items);
  // El descuento lo calcula el backend según el usuario; aquí solo lo mostramos
  const descuento = usuario && usuario.descuento ? usuario.descuento : 0;
  const totalPagar = Math.round(subtotal * (1 - descuento / 100));

  return (
    <>
      <Header />

      {/* Contenido principal del carrito */}
      <main>
        <section className="catalogo">
          <h1>Mi carrito de compras</h1>
          <br />

          {/* Lista de productos en el carrito */}
          <div id="lista-carrito">
            {items.length === 0 ? (
              <p>Tu carrito está vacío.</p>
            ) : (
              items.map((item, index) => (
                <div className="item-carrito" key={`${item.id}-${index}`}>
                  <div>
                    <strong>{item.emoji} {item.nombre}</strong>
                    {item.mensaje && (
                      <p style={{ fontSize: '0.85rem' }}>Mensaje: "{item.mensaje}"</p>
                    )}
                    <p>{formatearPrecio(item.precio)} c/u</p>
                  </div>
                  <div className="cantidad-controles">
                    <button onClick={() => handleCambiarCantidad(index, -1)}>-</button>
                    <span>{item.cantidad}</span>
                    <button onClick={() => handleCambiarCantidad(index, 1)}>+</button>
                  </div>
                  <button className="btn btn-rosa" onClick={() => handleQuitar(index)}>
                    Quitar
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Resumen del total */}
          <div className="resumen-carrito">
            {descuento > 0 && (
              <p>Subtotal: {formatearPrecio(subtotal)} · Tu descuento: {descuento}%</p>
            )}
            <h2>
              Total: <span id="total-carrito">{formatearPrecio(totalPagar)}</span>
            </h2>
            {!usuario && items.length > 0 && (
              <p style={{ fontSize: '0.9rem' }}>Debes iniciar sesión para confirmar tu pedido.</p>
            )}
            {error && <p className="mensaje-error">{error}</p>}
            <br />
            <button className="btn" onClick={handlePagar} disabled={items.length === 0 || enviando}>
              {enviando ? 'Enviando...' : 'Pagar'}
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};
