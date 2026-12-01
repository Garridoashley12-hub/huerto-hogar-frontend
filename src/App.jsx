import { Routes, Route } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import Home from './pages/Home.jsx'
import Carrito from './pages/Carrito.jsx'
import Blogs from './pages/Blogs.jsx'
import Nosotros from './pages/Nosotros.jsx'
import Login from './pages/Login.jsx'
import Registro from './pages/Registro.jsx'
import NoAutorizado from './pages/NoAutorizado.jsx'
import AdminHome from './pages/AdminHome.jsx'
import AdminProductos from './pages/AdminProductos.jsx'
import AdminUsuarios from './pages/AdminUsuarios.jsx'
import Mensajes from './pages/Mensajes.jsx'
import AdminOrdenes from './pages/AdminOrdenes.jsx'
import MisBoletas from './pages/MisBoletas.jsx'

const SOLO_ADMIN = ['ADMINISTRADOR']
const ADMIN_Y_VENDEDOR = ['ADMINISTRADOR', 'VENDEDOR']
const SOLO_CLIENTE = ['CLIENTE']

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        {/* Publicas */}
        <Route path="/" element={<Home />} />
        <Route path="/carrito" element={<Carrito />} />
        <Route path="/blogs" element={<Blogs />} />
        <Route path="/nosotros" element={<Nosotros />} />
        <Route path="/login" element={<Login />} />
        <Route path="/registro" element={<Registro />} />
        <Route path="/no-autorizado" element={<NoAutorizado />} />

        {/* Solo administrador */}
        <Route path="/admin" element={<ProtectedRoute rolesPermitidos={SOLO_ADMIN}><AdminHome /></ProtectedRoute>} />
        <Route path="/admin/usuarios" element={<ProtectedRoute rolesPermitidos={SOLO_ADMIN}><AdminUsuarios /></ProtectedRoute>} />
        <Route path="/admin/mensajes" element={<ProtectedRoute rolesPermitidos={SOLO_ADMIN}><Mensajes /></ProtectedRoute>} />

        {/* Administrador y vendedor */}
        <Route path="/admin/productos" element={<ProtectedRoute rolesPermitidos={ADMIN_Y_VENDEDOR}><AdminProductos /></ProtectedRoute>} />
        <Route path="/admin/ordenes" element={<ProtectedRoute rolesPermitidos={ADMIN_Y_VENDEDOR}><AdminOrdenes /></ProtectedRoute>} />

        {/* Solo cliente */}
        <Route path="/mis-boletas" element={<ProtectedRoute rolesPermitidos={SOLO_CLIENTE}><MisBoletas /></ProtectedRoute>} />

        <Route path="*" element={<div className="container py-5"><h2>Pagina no encontrada</h2></div>} />
      </Route>
    </Routes>
  )
}