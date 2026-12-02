// ============================================
// AdminPedidosPage.jsx
// Lista todos los pedidos y permite cambiar su
// estado o eliminarlos. Solo rol ADMIN.
// ============================================
import React, { useEffect, useState } from 'react';
import { getPedidos, actualizarEstadoPedido, deletePedido, ESTADOS_PEDIDO } from './pedidos.js';
import { formatearPrecio } from './productos.js';
import { Header, Footer } from './Header.jsx';

export const AdminPedidosPage = () => {
  const [pedidos, setPedidos] = useState([]);
  const [mensaje, setMensaje] = useState('');

  const cargar = () => {
    getPedidos()
      .then(setPedidos)
      .catch((err) => setMensaje(err.message));
  };

  useEffect(cargar, []);

  const handleEstado = async (pedido, estado) => {
    try {
      await actualizarEstadoPedido(pedido.id, estado); // PUT
      setMensaje(`Pedido N° ${pedido.id} ahora está ${estado}.`);
      cargar();
    } catch (err) {
      setMensaje(err.message);
    }
  };

  const handleEliminar = async (pedido) => {
    if (!window.confirm(`¿Eliminar el pedido N° ${pedido.id}?`)) return;
    try {
      await deletePedido(pedido.id); // DELETE
      setMensaje('Pedido eliminado.');
      cargar();
    } catch (err) {
      setMensaje(err.message);
    }
  };

  return (
    <>
      <Header />
      <main>
        <section className="catalogo">
          <h1>Administrar pedidos</h1>
          <br />
          {mensaje && <p style={{ marginBottom: '15px' }}><strong>{mensaje}</strong></p>}
          {pedidos.length === 0 && <p>No hay pedidos registrados.</p>}

          {pedidos.length > 0 && (
            <table className="tabla-admin">
              <thead>
                <tr>
                  <th>N°</th><th>Fecha</th><th>Cliente</th><th>Detalle</th><th>Total</th><th>Estado</th><th></th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((pedido) => (
                  <tr key={pedido.id}>
                    <td>{pedido.id}</td>
                    <td>{new Date(pedido.fecha).toLocaleDateString('es-CL')}</td>
                    <td>{pedido.nombreCliente}<br /><small>{pedido.correoCliente}</small></td>
                    <td>
                      {pedido.items.map((item, i) => (
                        <div key={i}>{item.cantidad} x {item.nombreProducto}</div>
                      ))}
                    </td>
                    <td>{formatearPrecio(pedido.total)}</td>
                    <td>
                      <select value={pedido.estado} onChange={(e) => handleEstado(pedido, e.target.value)}>
                        {ESTADOS_PEDIDO.map((estado) => (
                          <option key={estado} value={estado}>{estado}</option>
                        ))}
                      </select>
                    </td>
                    <td>
                      <button className="btn btn-rosa" onClick={() => handleEliminar(pedido)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
      <Footer />
    </>
  );
};
