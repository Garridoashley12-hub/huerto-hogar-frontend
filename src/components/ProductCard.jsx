import { useState } from 'react';
import { formatoCLP } from '../utils/validaciones.js';
import { normalizarProducto } from '../api/catalogoApi';

export default function ProductCard({ producto, onAgregar }) {
  const [cantidad, setCantidad] = useState(1);
  const item = normalizarProducto(producto);
  const etiquetaCodigo = item.codigo || item.id;
  const sinStock = item.stock <= 0;

  const handleClick = () => {
    if (sinStock || typeof onAgregar !== 'function') return;
    const cant = Math.max(1, parseInt(cantidad, 10) || 1);
    onAgregar(item, cant);
  };

  return (
    <div className="col-md-6 col-lg-4">
      <div className="card h-100 shadow-sm border-0">
        <img src={item.imagen} className="card-img-top product-img" alt={item.nombre} />
        <div className="card-body d-flex flex-column">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <span className="badge bg-success">{etiquetaCodigo}</span>
            <span className="badge bg-light text-dark border">{item.categoriaNombre}</span>
          </div>
          <h5 className="card-title fw-bold">{item.nombre}</h5>
          <p className="card-text text-secondary small flex-grow-1">{item.descripcion}</p>
          {item.alertaStock && !sinStock && (
            <div className="mb-2">
              <span className="badge bg-warning text-dark">Stock crítico ({item.stock})</span>
            </div>
          )}
          <div className="fw-bold text-emerald mb-3">
            {formatoCLP(item.precio)} / {item.unidad}
          </div>
          <div className="d-flex align-items-center gap-2">
            <input
              type="number"
              min="1"
              max={sinStock ? undefined : item.stock}
              value={cantidad}
              disabled={sinStock}
              onChange={(e) => setCantidad(e.target.value)}
              className="form-control form-control-sm w-25"
            />
            <button
              type="button"
              className="btn btn-yellow btn-sm flex-grow-1"
              disabled={sinStock}
              onClick={handleClick}
            >
              {sinStock ? 'Sin stock' : 'Agregar al carrito'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
