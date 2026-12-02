// ============================================
// BlogDetalle1Page.jsx
// ============================================
import React from 'react';
import { Header, Footer } from './Header.jsx';

export const BlogDetalle1Page = () => {

  useEffect(() => {
    actualizarContador();
  }, []);

  const actualizarContador = () => {
    const carrito = obtenerCarrito();
    const totalItems = carrito.reduce((total, item) => total + item.cantidad, 0);
    setContadorCarrito(totalItems);
  };

  return (
    <>
      <Header />

      {/* Contenido principal de la publicación */}
      <main>
        <section style={{ padding: '40px 30px', maxWidth: '800px', margin: '0 auto' }}>
          <h1>El origen de la Torta de Manjar</h1>
          <div className="emoji-producto" style={{ fontSize: '5rem' }}>📖</div>
          <p>
            La Torta de Manjar es uno de los postres más queridos de Chile. Nació de la mezcla
            entre bizcochos tradicionales españoles y el manjar, un dulce de leche típico de nuestra
            región. En Pastelería Mil Sabores seguimos preparando esta receta con la misma
            dedicación de siempre.
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
};