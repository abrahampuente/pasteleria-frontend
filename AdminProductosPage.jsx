// ============================================
// AdminProductosPage.jsx
// CRUD de productos. Solo accesible con rol ADMIN
// (protegida en App.jsx con <RutaProtegida roles={["ADMIN"]}>
// y además el backend rechaza la petición si el token no es ADMIN).
// ============================================
import React, { useEffect, useState } from 'react';
import {
  getProductos,
  createProducto,
  updateProducto,
  deleteProducto,
  formatearPrecio,
} from './productos.js';
import { Header, Footer } from './Header.jsx';

const PRODUCTO_VACIO = {
  id: '',
  categoria: '',
  nombre: '',
  precio: '',
  emoji: '🎂',
  descripcion: '',
};

// Validación simple del formulario de producto
export function validarProducto(p) {
  const errores = {};
  if (!p.id || p.id.trim() === '') errores.id = 'El código es obligatorio.';
  if (!p.nombre || p.nombre.trim() === '') errores.nombre = 'El nombre es obligatorio.';
  if (!p.categoria || p.categoria.trim() === '') errores.categoria = 'La categoría es obligatoria.';
  if (!(Number(p.precio) > 0)) errores.precio = 'El precio debe ser mayor a 0.';
  return errores;
}

export const AdminProductosPage = () => {
  const [productos, setProductos] = useState([]);
  const [form, setForm] = useState(PRODUCTO_VACIO);
  const [editandoId, setEditandoId] = useState(null); // null = creando uno nuevo
  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState('');

  const cargar = () => {
    getProductos()
      .then(setProductos)
      .catch((err) => setMensaje(err.message));
  };

  useEffect(cargar, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleEditar = (producto) => {
    setEditandoId(producto.id);
    setForm({ ...producto, precio: String(producto.precio) });
    setErrores({});
    setMensaje('');
  };

  const handleCancelar = () => {
    setEditandoId(null);
    setForm(PRODUCTO_VACIO);
    setErrores({});
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nuevosErrores = validarProducto(form);
    setErrores(nuevosErrores);
    if (Object.keys(nuevosErrores).length > 0) return;

    const datos = { ...form, id: form.id.trim(), precio: Number(form.precio) };
    try {
      if (editandoId) {
        await updateProducto(editandoId, datos); // PUT
        setMensaje('Producto actualizado.');
      } else {
        await createProducto(datos); // POST
        setMensaje('Producto creado.');
      }
      handleCancelar();
      cargar();
    } catch (err) {
      setMensaje(err.message);
    }
  };

  const handleEliminar = async (producto) => {
    if (!window.confirm(`¿Eliminar "${producto.nombre}"?`)) return;
    try {
      await deleteProducto(producto.id); // DELETE
      setMensaje('Producto eliminado.');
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
          <h1>Administrar productos</h1>
          <br />

          <form className="formulario formulario-admin" onSubmit={handleSubmit} noValidate>
            <h2>{editandoId ? `Editando ${editandoId}` : 'Nuevo producto'}</h2>
            <div className="campo">
              <label htmlFor="id">Código</label>
              <input id="id" name="id" value={form.id} onChange={handleChange}
                disabled={editandoId !== null} placeholder="Ej: TC003" />
              <span className="mensaje-error">{errores.id}</span>
            </div>
            <div className="campo">
              <label htmlFor="nombre">Nombre</label>
              <input id="nombre" name="nombre" value={form.nombre} onChange={handleChange} />
              <span className="mensaje-error">{errores.nombre}</span>
            </div>
            <div className="campo">
              <label htmlFor="categoria">Categoría</label>
              <input id="categoria" name="categoria" value={form.categoria} onChange={handleChange}
                list="lista-categorias" />
              <datalist id="lista-categorias">
                {[...new Set(productos.map((p) => p.categoria))].map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
              <span className="mensaje-error">{errores.categoria}</span>
            </div>
            <div className="campo">
              <label htmlFor="precio">Precio</label>
              <input id="precio" name="precio" type="number" min="1" value={form.precio} onChange={handleChange} />
              <span className="mensaje-error">{errores.precio}</span>
            </div>
            <div className="campo">
              <label htmlFor="emoji">Emoji</label>
              <input id="emoji" name="emoji" value={form.emoji} onChange={handleChange} maxLength={4} />
            </div>
            <div className="campo">
              <label htmlFor="descripcion">Descripción</label>
              <textarea id="descripcion" name="descripcion" value={form.descripcion} onChange={handleChange} />
            </div>
            <button type="submit" className="btn">{editandoId ? 'Guardar cambios' : 'Crear producto'}</button>{' '}
            {editandoId && (
              <button type="button" className="btn btn-rosa" onClick={handleCancelar}>Cancelar</button>
            )}
          </form>

          {mensaje && <p style={{ margin: '15px 0' }}><strong>{mensaje}</strong></p>}

          <table className="tabla-admin">
            <thead>
              <tr>
                <th>Código</th><th>Producto</th><th>Categoría</th><th>Precio</th><th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productos.map((p) => (
                <tr key={p.id}>
                  <td>{p.id}</td>
                  <td>{p.emoji} {p.nombre}</td>
                  <td>{p.categoria}</td>
                  <td>{formatearPrecio(p.precio)}</td>
                  <td>
                    <button className="btn" onClick={() => handleEditar(p)}>Editar</button>{' '}
                    <button className="btn btn-rosa" onClick={() => handleEliminar(p)}>Eliminar</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </main>
      <Footer />
    </>
  );
};
