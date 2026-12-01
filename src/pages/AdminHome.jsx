import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { listarBoletas } from '../api/boletasApi'
import { listarProductos } from '../api/catalogoApi'
import { formatoCLP } from '../utils/validaciones.js'

const accesos = [
  { to: '/admin/ordenes', titulo: 'Gestionar Órdenes', texto: 'Ver boletas, su detalle y cambiar su estado.' },
  { to: '/admin/usuarios', titulo: 'Gestionar Usuarios', texto: 'Validar RUN, asignar roles y administrar cuentas.' },
  { to: '/admin/productos', titulo: 'Gestionar Productos', texto: 'Control de stock, precios y alertas de inventario.' },
  { to: '/admin/mensajes', titulo: 'Bandeja de Mensajes', texto: 'Revisar consultas y solicitudes de clientes.' },
]

export default function AdminHome() {
  const [boletas, setBoletas] = useState([])
  const [productos, setProductos] = useState([])

  useEffect(() => {
    listarBoletas().then(setBoletas).catch(() => setBoletas([]))
    listarProductos({ fallbackLocal: false }).then(setProductos).catch(() => setProductos([]))
  }, [])

  // Ingresos = suma de boletas ENTREGADAS
  const ingresos = boletas
    .filter((b) => b.estado === 'ENTREGADA')
    .reduce((suma, b) => suma + Number(b.total), 0)
  const pendientes = boletas.filter((b) => b.estado === 'PENDIENTE').length
  const criticos = productos.filter((p) => p.stock < p.stockCritico)

  const tarjetas = [
    { titulo: 'Boletas', valor: boletas.length, nota: 'Total registradas', borde: 'success', clase: 'text-success' },
    { titulo: 'Pendientes', valor: pendientes, nota: 'Por preparar', borde: 'warning', clase: 'text-warning' },
    { titulo: 'Ingresos entregados', valor: formatoCLP(ingresos), nota: 'Boletas ENTREGADAS', borde: 'primary', clase: 'text-primary' },
    { titulo: 'Stock Crítico', valor: criticos.length, nota: 'Requieren atención', borde: 'danger', clase: 'text-danger' },
  ]

  return (
    <div className="container py-5">
      <header className="mb-4">
        <h1 className="display-5 fw-bold mb-2">Dashboard Principal</h1>
        <p className="lead text-secondary">Bienvenido al panel de gestión de HuertoHogar.</p>
      </header>

      <section className="row g-4 mb-4">
        {tarjetas.map((t) => (
          <article className="col-md-3 col-sm-6" key={t.titulo}>
            <div className={`card shadow-sm border-start border-4 border-${t.borde} h-100`}>
              <div className="card-body">
                <h6 className="text-muted text-uppercase mb-1">{t.titulo}</h6>
                <h2 className="mb-0">{t.valor}</h2>
                <small className={t.clase}>{t.nota}</small>
              </div>
            </div>
          </article>
        ))}
      </section>

      {criticos.length > 0 && (
        <div className="alert alert-warning mb-5">
          <strong>Stock crítico:</strong>{' '}
          {criticos.map((p) => `${p.nombre} (${p.stock})`).join(', ')}.{' '}
          <Link to="/admin/productos">Ver productos</Link>
        </div>
      )}

      <section className="mb-5">
        <h5 className="fw-bold mb-3">Accesos Rápidos a Gestión</h5>
        <div className="row g-4">
          {accesos.map((a) => (
            <div className="col-md-3" key={a.to}>
              <Link to={a.to} className="text-decoration-none">
                <div className="card h-100 shadow-sm">
                  <div className="card-body text-center">
                    <h5 className="card-title">{a.titulo}</h5>
                    <p className="card-text text-muted">{a.texto}</p>
                  </div>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </section>
    </div>
  )
}
