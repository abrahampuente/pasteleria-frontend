// ============================================
// LoginPage.jsx 
// ============================================
import React, { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { validarLogin } from './validaciones.js';
import { useAuth } from './AuthContext.jsx';
import { Header, Footer } from './Header.jsx';

export const LoginPage = () => {
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { login, usuario } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  // Si ya tiene sesión, no tiene sentido mostrar el login
  if (usuario) return <Navigate to="/" replace />;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const resultado = validarLogin(correo, clave);

    if (!resultado.esValido) {
      setErrores(resultado.errores);
      return;
    }
    setErrores({});
    setErrorServidor('');
    setEnviando(true);
    try {
      // POST /api/auth/login -> el backend devuelve el JWT
      const usuarioLogueado = await login(correo.trim(), clave);
      // Volvemos a la página que pidió el login, o a la portada según el rol
      const destino =
        (location.state && location.state.desde) ||
        (usuarioLogueado.rol === 'ADMIN' ? '/admin/productos' : '/');
      navigate(destino, { replace: true });
    } catch (err) {
      setErrorServidor(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <Header />

      {/* Contenido principal del login */}
      <main>
        <section>
          <h1 style={{ textAlign: 'center', marginTop: '30px' }}>Iniciar sesión</h1>
          <form className="formulario" id="form-login" onSubmit={handleSubmit} noValidate>
            <div className="campo">
              <label htmlFor="login-correo">Correo</label>
              <input
                type="email"
                id="login-correo"
                maxLength={100}
                placeholder="tucorreo@gmail.com"
                value={correo}
                onChange={(e) => setCorreo(e.target.value)}
                className={errores.correo ? 'invalido' : ''}
              />
              <span className="mensaje-error" id="error-login-correo">
                {errores.correo}
              </span>
            </div>

            <div className="campo">
              <label htmlFor="login-clave">Contraseña</label>
              <input
                type="password"
                id="login-clave"
                maxLength={10}
                value={clave}
                onChange={(e) => setClave(e.target.value)}
                className={errores.clave ? 'invalido' : ''}
              />
              <span className="mensaje-error" id="error-login-clave">
                {errores.clave}
              </span>
            </div>

            {errorServidor && <p className="mensaje-error">{errorServidor}</p>}
            <button type="submit" className="btn" disabled={enviando}>
              {enviando ? 'Ingresando...' : 'Iniciar sesión'}
            </button>
            <p style={{ marginTop: '15px', fontSize: '0.9rem' }}>
              ¿No tienes cuenta?{' '}
              <Link to="/registro" style={{ color: 'var(--color-chocolate)', fontWeight: 'bold' }}>
                Regístrate aquí
              </Link>
            </p>
          </form>
        </section>
      </main>

      <Footer />
    </>
  );
};