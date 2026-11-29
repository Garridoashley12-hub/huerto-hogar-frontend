import React from 'react';
import { normalizarProducto } from '../api/catalogoApi';

export default function ProductCard({ producto, onAddToCart, onSelect }) {
  const item = normalizarProducto(producto);

  return (
    <article className="card producto-card" data-codigo={item.codigo}>
      <img
        src={item.imagen}
        alt={item.nombre}
        className="producto-img"
        onClick={() => onSelect && onSelect(item)}
        style={{ cursor: onSelect ? 'pointer' : 'default' }}
      />
      <div className="producto-body">
        <span className="producto-categoria">{item.categoriaNombre}</span>
        <h3
          className="producto-titulo"
          onClick={() => onSelect && onSelect(item)}
          style={{ cursor: onSelect ? 'pointer' : 'default' }}
        >
          {item.nombre}
        </h3>
        {item.descripcion && <p className="producto-desc">{item.descripcion}</p>}
        <p className="producto-precio">
          ${item.precio.toLocaleString('es-CL')}
          {item.unidad ? ` / ${item.unidad}` : ''}
        </p>
        {item.alertaStock && (
          <span className="badge-stock-critico">Stock crítico</span>
        )}
        <div className="producto-acciones">
          {onAddToCart && (
            <button
              type="button"
              className="btn btn-primary"
              disabled={item.stock <= 0}
              onClick={() => onAddToCart(item)}
            >
              {item.stock > 0 ? 'Agregar al carrito' : 'Sin stock'}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
