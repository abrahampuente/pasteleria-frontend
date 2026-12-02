// ============================================
// AccesoDenegadoPage.jsx
// Se muestra cuando un usuario sin el rol
// necesario intenta entrar a una página restringida.
// ============================================
import React from 'react';
import { Link } from 'react-router-dom';
import { Header, Footer } from './Header.jsx';

export const AccesoDenegadoPage = () => (
  <>
    <Header />
    <main>
      <section className="catalogo" style={{ textAlign: 'center' }}>
        <div className="emoji-producto" style={{ fontSize: '5rem' }}>🔒</div>
        <h1>Acceso denegado</h1>
        <p>No tienes permisos para ver esta página.</p>
        <br />
        <Link className="btn" to="/">Volver al inicio</Link>
      </section>
    </main>
    <Footer />
  </>
);
