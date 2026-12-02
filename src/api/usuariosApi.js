import { apiFetch } from './apiClient';

export const listarUsuarios = () => apiFetch('/usuarios');
export const crearUsuario = (datos) => apiFetch('/usuarios', { method: 'POST', body: datos });
export const actualizarUsuario = (id, datos) => apiFetch(`/usuarios/${id}`, { method: 'PUT', body: datos });
export const eliminarUsuario = (id) => apiFetch(`/usuarios/${id}`, { method: 'DELETE' });

// Texto para mostrar. La API usa las claves de la izquierda.
export const ROLES = {
  ADMINISTRADOR: 'Administrador',
  VENDEDOR: 'Vendedor',
  CLIENTE: 'Cliente',
};
