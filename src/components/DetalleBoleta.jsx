import { formatoCLP } from '../utils/validaciones.js';

export default function DetalleBoleta({ boleta }) {
  if (!boleta) return null;

  return (
    <div>
      <p><strong>N°:</strong> {boleta.id}</p>
      <p><strong>Cliente:</strong> {boleta.usuarioNombre}</p>
      <p><strong>Fecha:</strong> {new Date(boleta.fecha).toLocaleString('es-CL')}</p>
      <p><strong>Total:</strong> {formatoCLP(boleta.total)}</p>
      <p><strong>Estado:</strong> {boleta.estado}</p>
      {boleta.items && boleta.items.length > 0 && (
        <ul className="list-group mt-3">
          {boleta.items.map((item, idx) => (
            <li key={idx} className="list-group-item d-flex justify-content-between">
              <span>{item.nombre} x {item.cantidad}</span>
              <span>{formatoCLP(item.precioUnitario * item.cantidad)}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}