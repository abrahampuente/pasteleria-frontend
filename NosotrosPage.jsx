// ============================================
// NosotrosPage.jsx
// ============================================
import React from 'react';
import { Header, Footer } from './Header.jsx';

export const NosotrosPage = () => {

  return (
    <>
      <Header />

      {/* Contenido principal de Nosotros */}
      <main>
        <section style={{ padding: '40px 30px', maxWidth: '800px', margin: '0 auto' }}>
          <h1>Nosotros</h1>
          <p>
            Pastelería Mil Sabores celebra 50 años como un referente en la repostería chilena.
            Somos conocidos por haber participado en un récord Guinness en 1995, cuando
            colaboramos en la creación de la torta más grande del mundo.
          </p>
          <br />
          <h2>Misión</h2>
          <p>
            Ofrecer una experiencia dulce y memorable a nuestros clientes, con productos de
            repostería de alta calidad para todas las ocasiones.
          </p>
          <br />
          <h2>Visión</h2>
          <p>
            Ser la tienda online líder de productos de repostería en Chile, apoyando además la
            formación de nuevos talentos en gastronomía.
          </p>
          <br />
          <h2>Impacto comunitario</h2>
          <p>
            Cada compra apoya a los estudiantes de gastronomía de Duoc UC, quienes colaboran
            con recetas y contenido para nuestro blog.
          </p>
        </section>
      </main>

      <Footer />
    </>
  );
};