import { describe, expect, it, vi, beforeEach } from 'vitest';
import { crearBoleta, cambiarEstadoBoleta } from '../api/boletasApi';

describe('boletasApi', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('crearBoleta envía sólo productoId y cantidad, sin precios', async () => {
    const fetchFalso = vi.fn().mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 1, total: 2400, estado: 'PENDIENTE' }),
    });
    vi.stubGlobal('fetch', fetchFalso);

    const boleta = await crearBoleta([{ id: 1, nombre: 'Manzanas', precio: 1200, cantidad: 2 }]);

    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toMatch(/\/boletas$/);
    expect(opciones.method).toBe('POST');
    expect(JSON.parse(opciones.body)).toEqual({ items: [{ productoId: 1, cantidad: 2 }] });
    expect(opciones.body).not.toContain('precio');
    expect(boleta.total).toBe(2400);
  });

  it('un 409 (sin stock) llega como error con status y mensaje', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: false,
      status: 409,
      json: async () => ({ message: 'Stock insuficiente para Manzanas Fuji' }),
    }));

    await expect(cambiarEstadoBoleta(1, 'ENTREGADA')).rejects.toMatchObject({
      status: 409,
      message: 'Stock insuficiente para Manzanas Fuji',
    });
  });
});
