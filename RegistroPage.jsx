// ============================================
// RegistroPage.jsx
// ============================================
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { validarRegistro } from './validaciones.js';
import { useAuth } from './AuthContext.jsx';
import { Header, Footer } from './Header.jsx';

export const RegistroPage = () => {
  const [formData, setFormData] = useState({
    nombre: '',
    correo: '',
    clave: '',
    confirmarClave: '',
    fechaNacimiento: '',
    codigo: ''
  });

  const [errores, setErrores] = useState({});
  const [errorServidor, setErrorServidor] = useState('');
  const [enviando, setEnviando] = useState(false);
  const { registrar } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { id, value } = e.target;
    const keyMap = {
      'registro-nombre': 'nombre',
      'registro-correo': 'correo',
      'registro-clave': 'clave',
      'registro-clave-confirmar': 'confirmarClave',
      'registro-fecha-nacimiento': 'fechaNacimiento',
      'registro-codigo': 'codigo'
    };

    setFormData((prev) => ({
      ...prev,
      [keyMap[id]]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const resultado = validarRegistro(formData);

    if (!resultado.esValido) {
      setErrores(resultado.errores);
      return;
    }
    setErrores({});
    setErrorServidor('');
    setEnviando(true);
    try {
      // POST /api/auth/registro: el backend crea el usuario con rol CLIENTE
      // y devuelve el JWT, así queda logueado de inmediato
      await registrar({
        nombre: formData.nombre.trim(),
        correo: formData.correo.trim(),
        clave: formData.clave,
        fechaNacimiento: formData.fechaNacimiento,
        codigo: formData.codigo.trim(),
      });
      alert(resultado.mensajeBienvenida);
      navigate('/productos');
    } catch (err) {
      setErrorServidor(err.message);
    } finally {
      setEnviando(false);
    }
  };

  return (
    <>
      <Header />

      {/* Contenido principal del registro */}
      <main>
        <section>
          <h1 style={{ textAlign: 'center', marginTop: '30px' }}>Crear una cuenta</h1>
          <form className="formulario" id="form-registro" onSubmit={handleSubmit} noValidate>
            <div className="campo">
              <label htmlFor="registro-nombre">Nombre completo</label>
              <input
                type="text"
                id="registro-nombre"
                maxLength={50}
                value={formData.nombre}
                onChange={handleChange}
                className={errores.nombre ? 'invalido' : ''}
              />
              <span className="mensaje-error" id="error-registro-nombre">
                {errores.nombre}
              </span>
            </div>

            <div className="campo">
              <label htmlFor="registro-correo">Correo</label>
              <input
                type="email"
                id="registro-correo"
                maxLength={100}
                placeholder="tucorreo@duoc.cl"
                value={formData.correo}
                onChange={handleChange}
                className={errores.correo ? 'invalido' : ''}
              />
              <span className="mensaje-error" id="error-registro-correo">
                {errores.correo}
              </span>
            </div>

            <div className="campo">
              <label htmlFor="registro-clave">Contraseña</label>
              <input
                type="password"
                id="registro-clave"
                maxLength={10}
                value={formData.clave}
                onChange={handleChange}
                className={errores.clave ? 'invalido' : ''}
              />
              <span className="mensaje-error" id="error-registro-clave">
                {errores.clave}
              </span>
            </div>

            <div className="campo">
              <label htmlFor="registro-clave-confirmar">Confirmar contraseña</label>
              <input
                type="password"
                id="registro-clave-confirmar"
                maxLength={10}
                value={formData.confirmarClave}
                onChange={handleChange}
                className={errores.confirmarClave ? 'invalido' : ''}
              />
              <span className="mensaje-error" id="error-registro-clave-confirmar">
                {errores.confirmarClave}
              </span>
            </div>

            <div className="campo">
              <label htmlFor="registro-fecha-nacimiento">Fecha de nacimiento</label>
              <input
                type="date"
                id="registro-fecha-nacimiento"
                value={formData.fechaNacimiento}
                onChange={handleChange}
                className={errores.fechaNacimiento ? 'invalido' : ''}
              />
              <span className="mensaje-error" id="error-registro-fecha">
                {errores.fechaNacimiento}
              </span>
            </div>

            <div className="campo">
              <label htmlFor="registro-codigo">Código promocional (opcional)</label>
              <input
                type="text"
                id="registro-codigo"
                placeholder="Ej: FELICES50"
                value={formData.codigo}
                onChange={handleChange}
              />
              <p style={{ fontSize: '0.8rem', color: 'var(--color-texto-claro)', marginTop: '4px' }}>
                Con el código FELICES50 obtienes 10% de descuento de por vida.
              </p>
            </div>

            {errorServidor && <p className="mensaje-error">{errorServidor}</p>}
            <button type="submit" className="btn" disabled={enviando}>
              {enviando ? 'Registrando...' : 'Registrarme'}
            </button>
          </form>
        </section>
      </main>

      <Footer />
    </>
  );
};
