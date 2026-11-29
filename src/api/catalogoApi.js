import { apiFetch } from './apiClient';
import { productos as productosLocales } from '../data/productos';

export const CATEGORIAS_BASE = [
  'Frutas Frescas',
  'Verduras Orgánicas',
  'Productos Orgánicos',
  'Productos Lácteos',
];

export function normalizarProducto(p) {
  const categoriaNombre = p.categoriaNombre || p.categoria || 'Productos Orgánicos';
  const stock = Number(p.stock ?? 0);
  const stockCritico = Number(p.stockCritico ?? 0);
  return {
    id: p.id,
    codigo: p.codigo,
    nombre: p.nombre,
    descripcion: p.descripcion || '',
    precio: Number(p.precio ?? 0),
    unidad: p.unidad || 'unidad',
    stock,
    stockCritico,
    alertaStock: p.alertaStock ?? stock < stockCritico,
    imagenUrl: p.imagenUrl || p.imagen || '/img/manzana.jpg',
    imagen: p.imagenUrl || p.imagen || '/img/manzana.jpg',
    categoriaId: p.categoriaId ?? null,
    categoriaNombre,
    categoria: categoriaNombre,
  };
}

export async function listarProductos({ fallbackLocal = true } = {}) {
  try {
    const data = await apiFetch('/productos');
    return Array.isArray(data) ? data.map(normalizarProducto) : [];
  } catch (err) {
    if (!fallbackLocal) throw err;
    return productosLocales.map(normalizarProducto);
  }
}

export async function obtenerProducto(id) {
  const data = await apiFetch(`/productos/${id}`);
  return normalizarProducto(data);
}

export async function listarCategorias({ fallbackLocal = true } = {}) {
  try {
    const data = await apiFetch('/categorias');
    if (Array.isArray(data) && data.length > 0) return data;
    return fallbackLocal
      ? CATEGORIAS_BASE.map((nombre, idx) => ({ id: idx + 1, nombre }))
      : [];
  } catch (err) {
    if (!fallbackLocal) throw err;
    return CATEGORIAS_BASE.map((nombre, idx) => ({ id: idx + 1, nombre }));
  }
}

export async function crearProducto(payload, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const data = await apiFetch('/productos', { method: 'POST', body: payload, headers });
  return normalizarProducto(data);
}

export async function actualizarProducto(id, payload, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  const data = await apiFetch(`/productos/${id}`, { method: 'PUT', body: payload, headers });
  return normalizarProducto(data);
}

export async function eliminarProducto(id, token) {
  const headers = token ? { Authorization: `Bearer ${token}` } : {};
  return apiFetch(`/productos/${id}`, { method: 'DELETE', headers });
}
