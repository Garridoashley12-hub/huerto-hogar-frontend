const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080/api/v1';

// El access token vive SOLO en memoria (no en localStorage).
let accessToken = null;
let renovarSesion = null; // lo fija AuthContext: devuelve true si pudo renovar
let sesionExpirada = null; // lo fija AuthContext: limpia la sesión

export const setAccessToken = (token) => { accessToken = token; };
export const setRenovarSesion = (fn) => { renovarSesion = fn; };
export const setSesionExpirada = (fn) => { sesionExpirada = fn; };

async function ejecutar(path, { method = 'GET', body, headers = {} } = {}) {
  return fetch(`${BASE_URL}${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      ...headers,
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
}

export async function apiFetch(path, opciones = {}) {
  let res = await ejecutar(path, opciones);

  // Token vencido: renovar UNA vez y reintentar. Nunca para /auth/* (evita bucles).
  if (res.status === 401 && !path.startsWith('/auth/') && renovarSesion) {
    const renovado = await renovarSesion();
    if (renovado) {
      res = await ejecutar(path, opciones);
    } else if (sesionExpirada) {
      sesionExpirada();
    }
  }

  if (res.status === 204) return null;

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.message || `Error ${res.status}`);
    error.status = res.status;
    throw error;
  }
  return data;
}
