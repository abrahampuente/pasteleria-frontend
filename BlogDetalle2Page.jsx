// ============================================
// BlogDetalle2Page.jsx
// ============================================
import React from 'react';
import { Header, Footer } from './Header.jsx';

export const BlogDetalle2Page = () => {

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
          <h1>3 tips para decorar cupcakes</h1>
          <div className="emoji-producto" style={{ fontSize: '5rem' }}>🧁</div>
          <p>
            1. Deja enfriar completamente el cupcake antes de decorar.<br />
            2. Usa una manga pastelera para un acabado más parejo.<br />
            3. Agrega el topping (fruta, chocolate) justo antes de servir para que se vea fresco.
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
};