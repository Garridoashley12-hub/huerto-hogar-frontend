import { apiFetch } from './apiClient';

// Texto en español para mostrar. La API usa las claves de la izquierda.
export const ESTADOS = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  ENTREGADA: 'Entregada',
  CANCELADA: 'Cancelada',
};

export const listarBoletas = () => apiFetch('/boletas');
export const misBoletas = () => apiFetch('/boletas/mias');
export const obtenerBoleta = (id) => apiFetch(`/boletas/${id}`);
export const eliminarBoleta = (id) => apiFetch(`/boletas/${id}`, { method: 'DELETE' });

// items viene del carrito: [{ id, nombre, precio, cantidad }]
// El backend sólo recibe { productoId, cantidad }: NUNCA enviamos precios.
export const crearBoleta = (items) =>
  apiFetch('/boletas', {
    method: 'POST',
    body: { items: items.map((i) => ({ productoId: i.id, cantidad: i.cantidad })) },
  });

export const cambiarEstadoBoleta = (id, estado) =>
  apiFetch(`/boletas/${id}/estado`, { method: 'PUT', body: { estado } });
