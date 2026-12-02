// ============================================
// Header.jsx
// Encabezado común a todas las páginas. Muestra
// opciones distintas según la sesión y el rol.
// ============================================
import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "./AuthContext.jsx";
import { obtenerCarrito } from "./carrito.js";

function contarItems() {
  return obtenerCarrito().reduce((total, item) => total + item.cantidad, 0);
}

export function Header() {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const [contadorCarrito, setContadorCarrito] = useState(contarItems);
  const navigate = useNavigate();

  // El carrito avisa con el evento "carrito-actualizado" cuando cambia
  useEffect(() => {
    const actualizar = () => setContadorCarrito(contarItems());
    window.addEventListener("carrito-actualizado", actualizar);
    return () => window.removeEventListener("carrito-actualizado", actualizar);
  }, []);

  const handleCerrarSesion = () => {
    cerrarSesion();
    navigate("/");
  };

  return (
    <header>
      <div className="logo">Pastelería Mil Sabores</div>
      <nav>
        <ul>
          <li><Link to="/">Home</Link></li>
          <li><Link to="/productos">Productos</Link></li>
          <li><Link to="/nosotros">Nosotros</Link></li>
          <li><Link to="/blogs">Blogs</Link></li>
          <li><Link to="/contacto">Contacto</Link></li>
          {/* Solo visible para administradores */}
          {esAdmin && <li><Link to="/admin/productos">Admin productos</Link></li>}
          {esAdmin && <li><Link to="/admin/pedidos">Admin pedidos</Link></li>}
        </ul>
      </nav>
      <div className="header-derecha">
        {usuario ? (
          <>
            <span className="saludo">Hola, {usuario.nombre.split(" ")[0]}</span>
            <Link to="/mis-pedidos">Mis pedidos</Link>
            <button className="link-boton" onClick={handleCerrarSesion}>
              Cerrar sesión
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Iniciar sesión</Link>
            <Link to="/registro">Registrarse</Link>
          </>
        )}
        <Link className="carrito-icono" to="/carrito">
          🛒 <span id="contador-carrito">{contadorCarrito}</span>
        </Link>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer>
      <p>Pastelería Mil Sabores &copy; 2026 - Celebrando 50 años de tradición</p>
      <p>Síguenos: <a href="#">Instagram</a> · <a href="#">Facebook</a></p>
    </footer>
  );
}
