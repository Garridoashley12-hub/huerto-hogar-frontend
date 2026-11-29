import { describe, expect, it, vi, beforeEach } from 'vitest';
import { listarProductos, normalizarProducto } from '../api/catalogoApi';

describe('catalogoApi', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('normaliza un producto del backend e indica alertaStock cuando stock < stockCritico', () => {
    const prod = normalizarProducto({
      id: 4,
      codigo: 'VR001',
      nombre: 'Zanahorias Orgánicas',
      precio: 900,
      unidad: 'kilo',
      stock: 15,
      stockCritico: 20,
      categoriaNombre: 'Verduras Orgánicas',
    });

    expect(prod.categoria).toBe('Verduras Orgánicas');
    expect(prod.alertaStock).toBe(true);
  });

  it('usa el catálogo local como fallback si la API no responde', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('Network error')));
    const lista = await listarProductos({ fallbackLocal: true });
    expect(Array.isArray(lista)).toBe(true);
    expect(lista.length).toBeGreaterThan(0);
  });
});
