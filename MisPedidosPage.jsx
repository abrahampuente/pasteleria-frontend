// ============================================
// MisPedidosPage.jsx
// Pedidos del usuario logueado (requiere sesión).
// ============================================
import React, { useEffect, useState } from 'react';
import { getMisPedidos } from './pedidos.js';
import { formatearPrecio } from './productos.js';
import { Header, Footer } from './Header.jsx';

export const MisPedidosPage = () => {
  const [pedidos, setPedidos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /api/pedidos/mis-pedidos (el backend identifica al usuario por su JWT)
  useEffect(() => {
    getMisPedidos()
      .then(setPedidos)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  }, []);

  return (
    <>
      <Header />
      <main>
        <section className="catalogo">
          <h1>Mis pedidos</h1>
          <br />
          {cargando && <p>Cargando...</p>}
          {error && <p className="mensaje-error">{error}</p>}
          {!cargando && !error && pedidos.length === 0 && <p>Aún no tienes pedidos.</p>}

          {pedidos.map((pedido) => (
            <div className="item-carrito tarjeta-pedido" key={pedido.id}>
              <div>
                <strong>Pedido N° {pedido.id}</strong>
                <p>{new Date(pedido.fecha).toLocaleString('es-CL')}</p>
                <ul>
                  {pedido.items.map((item, i) => (
                    <li key={i}>
                      {item.cantidad} x {item.nombreProducto}
                      {item.mensaje && ` ("${item.mensaje}")`}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <span className={`estado estado-${pedido.estado.toLowerCase()}`}>{pedido.estado}</span>
                <p className="precio">{formatearPrecio(pedido.total)}</p>
              </div>
            </div>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
};
