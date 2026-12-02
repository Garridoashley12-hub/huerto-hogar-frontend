import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../context/CartContext.jsx'
import Modal from '../components/Modal.jsx'
import { formatoCLP } from '../utils/validaciones.js'
import { crearBoleta } from '../api/boletasApi'

export default function Carrito() {
  const { items, cambiarCantidad, eliminar, vaciar, total } = useCart()
  const [pagando, setPagando] = useState(false)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState(null)
  const [confirmacion, setConfirmacion] = useState(null)
  const navigate = useNavigate()

  const pagar = async (e) => {
    e.preventDefault()
    setError(null)
    setEnviando(true)
    try {
      const boleta = await crearBoleta(items)
      setConfirmacion(boleta)
      vaciar()
      setPagando(false)
    } catch (err) {
      setPagando(false)
      // 401: no hay sesión → al login (y luego vuelve al carrito)
      if (err.status === 401) {
        navigate('/login', { state: { desde: '/carrito' } })
        return
      }
      // 403: hay sesión, pero el rol no es CLIENTE (sólo el cliente compra)
      if (err.status === 403) {
        setError('Solo los clientes pueden comprar. Inicia sesión con una cuenta de cliente.')
        return
      }
      // 409 (sin stock) u otro error: mostramos el mensaje y NO vaciamos el carrito
      setError(err.message)
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Tu Carrito de Compras</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {confirmacion && (
        <div className="alert alert-success">
          <strong>¡Compra realizada!</strong> Boleta N° {confirmacion.id} por {formatoCLP(confirmacion.total)}.
        </div>
      )}
      <div className="row g-4">
        <div className="col-lg-8">
          <div className="table-responsive">
            <table className="table align-middle">
              <thead className="table-light">
                <tr><th>Producto</th><th>Precio</th><th>Cantidad</th><th>Subtotal</th><th></th></tr>
              </thead>
              <tbody>
                {items.length === 0 ? (
                  <tr><td colSpan="5" className="text-center py-4 text-secondary">El carrito está vacío.</td></tr>
                ) : (
                  items.map((i) => (
                    <tr key={i.id}>
                      <td className="fw-bold">{i.nombre} <span className="badge bg-secondary ms-1">{i.id}</span></td>
                      <td>{formatoCLP(i.precio)}</td>
                      <td>
                        <input
                          type="number" min="1" value={i.cantidad}
                          className="form-control form-control-sm w-auto d-inline"
                          style={{ width: 80 }}
                          onChange={(e) => { const v = parseInt(e.target.value, 10); if (v > 0) cambiarCantidad(i.id, v) }}
                        />
                      </td>
                      <td className="fw-bold text-emerald">{formatoCLP(i.precio * i.cantidad)}</td>
                      <td><button className="btn btn-sm btn-outline-danger" onClick={() => eliminar(i.id)}>Eliminar</button></td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {items.length > 0 && <button className="btn btn-outline-secondary btn-sm" onClick={vaciar}>Vaciar carrito</button>}
        </div>

        <div className="col-lg-4">
          <div className="card shadow-sm p-4">
            <h4 className="fw-bold mb-3">Resumen de Compra</h4>
            <div className="d-flex justify-content-between mb-2"><span>Subtotal:</span><span>{formatoCLP(total)}</span></div>
            <hr />
            <div className="d-flex justify-content-between fw-bold fs-5 mb-4"><span>Total:</span><span>{formatoCLP(total)}</span></div>
            <button className="btn btn-success w-100 py-2 fw-bold" disabled={items.length === 0} onClick={() => setPagando(true)}>
              Proceder al Pago
            </button>
          </div>
        </div>
      </div>

      <Modal abierto={pagando} titulo="Confirmar compra" onCerrar={() => setPagando(false)} grande={false}>
        <form onSubmit={pagar}>
          <p className="fw-bold">Total a pagar: {formatoCLP(total)}</p>
          <p className="text-secondary small">El total final lo calcula el servidor con los precios vigentes.</p>
          <button type="submit" className="btn btn-success w-100" disabled={enviando}>
            {enviando ? 'Procesando…' : 'Confirmar compra'}
          </button>
        </form>
      </Modal>
    </div>
  )
}
