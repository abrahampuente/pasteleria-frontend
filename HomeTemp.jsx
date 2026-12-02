// ============================================
// Home.jsx
// ============================================
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProductos, formatearPrecio } from './productos.js';
import { agregarAlCarrito } from './carrito.js';
import { Header, Footer } from './Header.jsx';

export const Home = () => {
  const [productos, setProductos] = useState([]);
  const [error, setError] = useState('');

  // Cargar productos desde el backend al abrir la página
  useEffect(() => {
    getProductos()
      .then((datos) => setProductos(datos.slice(0, 6))) // mostramos solo algunos
      .catch(() => setError('No se pudieron cargar los productos. ¿Está encendido el backend?'));
  }, []);

  const handleAgregarAlCarrito = (producto) => {
    agregarAlCarrito(producto, "");
    alert(`Se agregó ${producto.nombre} al carrito.`);
  };

  return (
    <>
      <Header />

      {/* Contenido principal de la página de inicio */}
      <main>
        {/* Sección hero */}
        <section className="hero">
          <div className="hero-texto">
            <h1>Celebra la dulzura de la vida</h1>
            <p>
              Hace 50 años endulzamos momentos especiales con tortas y productos de repostería hechos con dedicación. Descubre nuestra tienda online y arma tu pedido en pocos clics.
            </p>
            <br />
            <Link className="btn" to="/productos">Ver productos</Link>
          </div>
          <div className="hero-imagen">🎂</div>
        </section>

        {/* Lista de productos destacados */}
        <section className="catalogo">
          <h2>Algunos de nuestros productos</h2>
          <br />
          {error && <p className="mensaje-error">{error}</p>}
          <div className="grid-productos" id="grid-productos">
            {productos.map((producto) => (
              <div className="tarjeta-producto" key={producto.id}>
                <div className="emoji-producto">{producto.emoji}</div>
                <h3>{producto.nombre}</h3>
                <p className="precio">{formatearPrecio(producto.precio)}</p>
                <button
                  className="btn"
                  onClick={() => handleAgregarAlCarrito(producto)}
                  style={{ marginTop: '10px' }}
                >
                  Añadir al carrito
                </button>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};
