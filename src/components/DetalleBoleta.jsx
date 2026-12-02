import { ESTADOS } from '../api/boletasApi';
import { formatoCLP } from '../utils/validaciones.js';

// Muestra una boleta completa: cabecera + líneas de detalle.
export default function DetalleBoleta({ boleta }) {
  if (!boleta) return null;
  return (
    <div>
      <p className="mb-1"><strong>Boleta N°:</strong> {boleta.id}</p>
      <p className="mb-1"><strong>Cliente:</strong> {boleta.usuarioNombre}</p>
      <p className="mb-1"><strong>Fecha:</strong> {new Date(boleta.fecha).toLocaleString('es-CL')}</p>
      <p className="mb-3"><strong>Estado:</strong> {ESTADOS[boleta.estado] ?? boleta.estado}</p>
      <table className="table table-sm align-middle">
        <thead className="table-light">
          <tr><th>Código</th><th>Producto</th><th>Cantidad</th><th>Precio unitario</th><th>Subtotal</th></tr>
        </thead>
        <tbody>
          {(boleta.detalles ?? []).map((d) => (
            <tr key={d.productoId}>
              <td>{d.codigoProducto}</td>
              <td>{d.nombreProducto}</td>
              <td>{d.cantidad}</td>
              <td>{formatoCLP(d.precioUnitario)}</td>
              <td>{formatoCLP(d.subtotal)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="text-end fs-5 fw-bold">Total: {formatoCLP(boleta.total)}</p>
    </div>
  );
}
