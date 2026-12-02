import { useEffect, useState } from 'react';
import Modal from '../components/Modal.jsx';
import DetalleBoleta from '../components/DetalleBoleta.jsx';
import { listarBoletas, cambiarEstadoBoleta, ESTADOS } from '../api/boletasApi';
import { formatoCLP } from '../utils/validaciones.js';
import { useAuth } from '../context/AuthContext.jsx';

const claseEstado = (estado) => {
  switch (estado) {
    case 'PENDIENTE': return 'bg-warning text-dark';
    case 'EN_PREPARACION': return 'bg-info text-dark';
    case 'ENTREGADA': return 'bg-success';
    case 'CANCELADA': return 'bg-danger';
    default: return 'bg-secondary';
  }
};

// Sólo el ADMINISTRADOR cambia el estado. El vendedor ve las boletas y su detalle, sin modificarlas.
export default function AdminOrdenes() {
  const { tieneRol } = useAuth();
  const puedeCambiarEstado = tieneRol('ADMINISTRADOR');
  const [boletas, setBoletas] = useState([]);
  const [error, setError] = useState(null);
  const [seleccionada, setSeleccionada] = useState(null);

  useEffect(() => {
    listarBoletas().then(setBoletas).catch((e) => setError(e.message));
  }, []);

  const cambiarEstado = async (id, estado) => {
    setError(null);
    try {
      const actualizada = await cambiarEstadoBoleta(id, estado);
      setBoletas((prev) => prev.map((b) => (b.id === id ? actualizada : b)));
    } catch (e) {
      setError(e.message); // ej.: "No se puede pasar de ENTREGADA a CANCELADA"
    }
  };

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Órdenes (boletas)</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      <div className="table-responsive">
        <table className="table align-middle">
          <thead className="table-light">
            <tr><th>N°</th><th>Cliente</th><th>Fecha</th><th>Total</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {boletas.length === 0 ? (
              <tr><td colSpan="6" className="text-center py-4 text-secondary">No hay boletas.</td></tr>
            ) : (
              boletas.map((b) => (
                <tr key={b.id}>
                  <td>{b.id}</td>
                  <td>{b.usuarioNombre}</td>
                  <td>{new Date(b.fecha).toLocaleString('es-CL')}</td>
                  <td>{formatoCLP(b.total)}</td>
                  <td>
                    {puedeCambiarEstado ? (
                      <select
                        className="form-select form-select-sm w-auto"
                        aria-label={`Estado de la boleta ${b.id}`}
                        value={b.estado}
                        onChange={(e) => cambiarEstado(b.id, e.target.value)}
                      >
                        {Object.entries(ESTADOS).map(([clave, texto]) => (
                          <option key={clave} value={clave}>{texto}</option>
                        ))}
                      </select>
                    ) : (
                      <span className={`badge ${claseEstado(b.estado)}`}>{ESTADOS[b.estado] ?? b.estado}</span>
                    )}
                  </td>
                  <td>
                    <button className="btn btn-sm btn-outline-success" onClick={() => setSeleccionada(b)}>
                      Ver detalle
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <Modal abierto={!!seleccionada} titulo="Detalle de boleta" onCerrar={() => setSeleccionada(null)}>
        <DetalleBoleta boleta={seleccionada} />
      </Modal>
    </div>
  );
}
