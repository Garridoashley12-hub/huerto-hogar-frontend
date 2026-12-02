import { apiFetch } from './apiClient';

export const login = (email, password) =>
  apiFetch('/auth/login', { method: 'POST', body: { email, password } });

export const registrar = (datos) =>
  apiFetch('/auth/register', { method: 'POST', body: datos });

export const refrescar = (refreshToken) =>
  apiFetch('/auth/refresh', { method: 'POST', body: { refreshToken } });

export const cerrarSesion = (refreshToken) =>
  apiFetch('/auth/logout', { method: 'POST', body: { refreshToken } });

export const obtenerMe = () => apiFetch('/auth/me');
