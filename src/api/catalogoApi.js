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
  const stock = p.stock == null ? 50 : Number(p.stock);
  const stockCritico = p.stockCritico == null ? 10 : Number(p.stockCritico);
  const imagen = p.imagenUrl || p.imagen || '/img/manzana.jpg';
  return {
    id: p.id,
    codigo: p.codigo || (typeof p.id === 'string' ? p.id : ''),
    nombre: p.nombre,
    descripcion: p.descripcion || '',
    precio: Number(p.precio ?? 0),
    unidad: p.unidad || 'unidad',
    stock,
    stockCritico,
    alertaStock: p.alertaStock ?? stock < stockCritico,
    imagenUrl: imagen,
    imagen,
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
