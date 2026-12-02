// ============================================
// ProductosPage.jsx
// ============================================
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { getProductos, formatearPrecio } from './productos.js';
import { Header, Footer } from './Header.jsx';

export const ProductosPage = () => {
  const [productos, setProductos] = useState([]);
  const [categoriaSel, setCategoriaSel] = useState('Todos');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // GET /api/productos al abrir la página
  useEffect(() => {
    getProductos()
      .then(setProductos)
      .catch(() => setError('No se pudieron cargar los productos. ¿Está encendido el backend?'))
      .finally(() => setCargando(false));
  }, []);

  // Obtener categorías únicas partiendo por "Todos"
  const categorias = ['Todos', ...new Set(productos.map((p) => p.categoria))];

  // Filtrar catálogo por categoría seleccionada
  const productosFiltrados =
    categoriaSel === 'Todos'
      ? productos
      : productos.filter((p) => p.categoria === categoriaSel);

  return (
    <>
      <Header />

      {/* Contenido principal del catálogo */}
      <main>
        <section className="catalogo">
          <h1>Nuestros productos</h1>
          <p>Filtra por categoría para encontrar lo que buscas.</p>
          <br />

          {cargando && <p>Cargando productos...</p>}
          {error && <p className="mensaje-error">{error}</p>}

          {/* Botones de filtro de categorías */}
          <div className="filtros" id="filtros">
            {categorias.map((cat) => (
              <button
                key={cat}
                className={categoriaSel === cat ? 'activo' : ''}
                onClick={() => setCategoriaSel(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Grid con las tarjetas de productos */}
          <div className="grid-productos" id="grid-productos">
            {productosFiltrados.map((producto) => (
              <div className="tarjeta-producto" key={producto.id}>
                <div className="emoji-producto">{producto.emoji}</div>
                <h3>{producto.nombre}</h3>
                <p className="precio">{formatearPrecio(producto.precio)}</p>
                <Link className="btn" to={`/producto/${producto.id}`}>
                  Ver más
                </Link>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};
