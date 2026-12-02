import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'

// Enlaces de la tienda (visitantes, clientes y administrador)
const linksTienda = [
  { to: '/', label: 'Inicio', end: true },
  { to: '/carrito', label: 'Tienda / Carrito' },
  { to: '/blogs', label: 'Blogs' },
  { to: '/nosotros', label: 'Nosotros' },
]

// El vendedor SOLO ve productos y órdenes (Anexo 1: "todos los demás accesos no deben aparecer")
const linksVendedor = [
  { to: '/admin/productos', label: 'Productos' },
  { to: '/admin/ordenes', label: 'Órdenes' },
]

export default function Navbar() {
  const [abierto, setAbierto] = useState(false)
  const { totalItems } = useCart()
  const { usuario, tieneRol, logout } = useAuth()
  const navigate = useNavigate()
  const cerrar = () => setAbierto(false)

  const esVendedor = tieneRol('VENDEDOR')
  const links = esVendedor ? linksVendedor : linksTienda

  const salir = async () => {
    cerrar()
    await logout()
    navigate('/login', { replace: true })
  }

  return (
    <nav className="navbar navbar-expand-lg navbar-dark navbar-green shadow-sm">
      <div className="container">
        <Link to={esVendedor ? '/admin/productos' : '/'} className="navbar-brand d-flex align-items-center gap-2 brand-text text-white text-decoration-none" onClick={cerrar}>
          <img src="/img/logo.png" alt="Logo HuertoHogar" className="logo-img" />
          <span>HuertoHogar</span>
        </Link>
        <button className="navbar-toggler" type="button" onClick={() => setAbierto(!abierto)} aria-label="Menú">
          <span className="navbar-toggler-icon"></span>
        </button>
        <div className={`collapse navbar-collapse ${abierto ? 'show' : ''}`}>
          <ul className="navbar-nav me-auto">
            {links.map((l) => (
              <li className="nav-item" key={l.to}>
                <NavLink to={l.to} end={l.end} className="nav-link" onClick={cerrar}>{l.label}</NavLink>
              </li>
            ))}
            {tieneRol('CLIENTE') && (
              <li className="nav-item">
                <NavLink to="/mis-boletas" className="nav-link" onClick={cerrar}>Mis boletas</NavLink>
              </li>
            )}
            {tieneRol('ADMINISTRADOR') && (
              <li className="nav-item">
                <NavLink to="/admin" className="nav-link text-danger" onClick={cerrar}>Panel Admin</NavLink>
              </li>
            )}
            {!usuario && (
              <>
                <li className="nav-item">
                  <NavLink to="/login" className="nav-link" onClick={cerrar}>Iniciar Sesión</NavLink>
                </li>
                <li className="nav-item">
                  <NavLink to="/registro" className="nav-link" onClick={cerrar}>Registro</NavLink>
                </li>
              </>
            )}
          </ul>
          <div className="d-flex align-items-center gap-2">
            {usuario && (
              <>
                <span className="text-white small">Hola, {usuario.nombre}</span>
                <button type="button" className="btn btn-sm btn-outline-light" onClick={salir}>Cerrar sesión</button>
              </>
            )}
            {!esVendedor && (
              <Link to="/carrito" className="btn btn-yellow position-relative d-flex align-items-center gap-2" onClick={cerrar}>
                <span>🛒 Carrito</span>
                <span className="badge bg-danger rounded-pill">{totalItems}</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  )
}
