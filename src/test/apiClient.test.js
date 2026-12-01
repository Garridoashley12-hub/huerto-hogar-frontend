import { describe, expect, it, vi, beforeEach } from 'vitest';
import { apiFetch, setAccessToken, setRenovarSesion, setSesionExpirada } from '../api/apiClient';

const respuesta = (status, cuerpo = {}) => ({
  ok: status >= 200 && status < 300,
  status,
  json: async () => cuerpo,
});

describe('apiClient (sesión con JWT)', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    setAccessToken(null);
    setRenovarSesion(null);
    setSesionExpirada(null);
  });

  it('envía el access token en la cabecera Authorization', async () => {
    const fetchFalso = vi.fn().mockResolvedValue(respuesta(200, []));
    vi.stubGlobal('fetch', fetchFalso);
    setAccessToken('token-de-prueba');

    await apiFetch('/boletas');

    const [, opciones] = fetchFalso.mock.calls[0];
    expect(opciones.headers.Authorization).toBe('Bearer token-de-prueba');
  });

  it('con 401 renueva la sesión UNA vez y reintenta la petición', async () => {
    const fetchFalso = vi.fn()
      .mockResolvedValueOnce(respuesta(401))
      .mockResolvedValueOnce(respuesta(200, [{ id: 1 }]));
    vi.stubGlobal('fetch', fetchFalso);
    const renovar = vi.fn().mockResolvedValue(true);
    setRenovarSesion(renovar);

    const datos = await apiFetch('/boletas');

    expect(renovar).toHaveBeenCalledTimes(1);
    expect(fetchFalso).toHaveBeenCalledTimes(2);
    expect(datos).toEqual([{ id: 1 }]);
  });

  it('si no se puede renovar, cierra la sesión y devuelve el error 401', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(401, { message: 'Sin sesión' })));
    setRenovarSesion(vi.fn().mockResolvedValue(false));
    const expirada = vi.fn();
    setSesionExpirada(expirada);

    await expect(apiFetch('/boletas')).rejects.toMatchObject({ status: 401 });
    expect(expirada).toHaveBeenCalledTimes(1);
  });

  it('no intenta renovar en las rutas /auth/ (evita bucles)', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(respuesta(401, { message: 'Credenciales inválidas' })));
    const renovar = vi.fn();
    setRenovarSesion(renovar);

    await expect(apiFetch('/auth/login', { method: 'POST', body: {} })).rejects.toMatchObject({ status: 401 });
    expect(renovar).not.toHaveBeenCalled();
  });
});
