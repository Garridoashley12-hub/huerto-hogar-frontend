import { apiFetch } from './apiClient';

export const ESTADOS = {
  PENDIENTE: 'Pendiente',
  EN_PREPARACION: 'En preparación',
  ENTREGADA: 'Entregada',
  CANCELADA: 'Cancelada',
};

export const listarBoletas = async () => {
  return apiFetch('/boletas');
};

export const misBoletas = async () => {
  return apiFetch('/boletas/mis-boletas');
};

export const cambiarEstadoBoleta = async (id, estado) => {
  return apiFetch(`/boletas/${id}/estado`, { 
    method: 'PATCH', 
    body: { estado } 
  });
};