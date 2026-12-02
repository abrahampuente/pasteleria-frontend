// ============================================
// BlogsPage.jsx
// ============================================
import React from 'react';
import { Header, Footer } from './Header.jsx';

export const BlogsPage = () => {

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

      {/* Contenido principal del blog */}
      <main>
        <section className="catalogo">
          <h1>Blog de repostería</h1>
          <p>
            Noticias, recetas y consejos escritos por estudiantes de gastronomía de Duoc UC.
          </p>
          <br />
          <div className="grid-productos">
            <div className="tarjeta-producto">
              <div className="emoji-producto">📖</div>
              <h3>El origen de la Torta de Manjar</h3>
              <p>
                Una receta tradicional chilena que pasa de generación en generación.
              </p>
              <br />
              <a className="btn" href="blog-detalle-1.html">
                Leer más
              </a>
            </div>

            <div className="tarjeta-producto">
              <div className="emoji-producto">🧁</div>
              <h3>3 tips para decorar cupcakes</h3>
              <p>
                Consejos simples de nuestros estudiantes para lograr un acabado profesional en casa.
              </p>
              <br />
              <a className="btn" href="blog-detalle-2.html">
                Leer más
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
};