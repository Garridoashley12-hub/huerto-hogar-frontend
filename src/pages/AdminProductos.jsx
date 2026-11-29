import React, { useEffect, useState } from 'react';
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
  listarCategorias,
  listarProductos,
} from '../api/catalogoApi';

const FORM_INICIAL = {
  codigo: '',
  nombre: '',
  descripcion: '',
  precio: '',
  unidad: 'kilo',
  stock: '0',
  stockCritico: '5',
  imagenUrl: '/img/manzana.jpg',
  categoriaId: '1',
};

export default function AdminProductos() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState(FORM_INICIAL);
  const [editandoId, setEditandoId] = useState(null);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  async function recargar() {
    setError('');
    try {
      const [prods, cats] = await Promise.all([listarProductos(), listarCategorias()]);
      setProductos(prods);
      setCategorias(cats);
      if (cats.length > 0 && !editandoId) {
        setForm((prev) => ({ ...prev, categoriaId: String(prev.categoriaId || cats[0].id) }));
      }
    } catch (err) {
      setError(err.message || 'Error al cargar productos');
    }
  }

  useEffect(() => {
    recargar();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje('');
    setError('');
    const payload = {
      codigo: form.codigo.trim(),
      nombre: form.nombre.trim(),
      descripcion: form.descripcion.trim(),
      precio: Number(form.precio),
      unidad: form.unidad.trim() || 'unidad',
      stock: Number(form.stock),
      stockCritico: Number(form.stockCritico),
      imagenUrl: form.imagenUrl.trim(),
      categoriaId: Number(form.categoriaId),
    };
    const token = localStorage.getItem('token') || '';
    try {
      if (editandoId) {
        await actualizarProducto(editandoId, payload, token);
        setMensaje('Producto actualizado correctamente.');
      } else {
        await crearProducto(payload, token);
        setMensaje('Producto creado correctamente.');
      }
      setForm(FORM_INICIAL);
      setEditandoId(null);
      await recargar();
    } catch (err) {
      setError(err.message || 'No se pudo guardar el producto');
    }
  };

  const handleEditar = (prod) => {
    setEditandoId(prod.id);
    setForm({
      codigo: prod.codigo || '',
      nombre: prod.nombre || '',
      descripcion: prod.descripcion || '',
      precio: String(prod.precio ?? ''),
      unidad: prod.unidad || 'kilo',
      stock: String(prod.stock ?? 0),
      stockCritico: String(prod.stockCritico ?? 0),
      imagenUrl: prod.imagenUrl || '/img/manzana.jpg',
      categoriaId: String(prod.categoriaId || 1),
    });
  };

  const handleEliminar = async (id) => {
    setMensaje('');
    setError('');
    const token = localStorage.getItem('token') || '';
    try {
      await eliminarProducto(id, token);
      setMensaje('Producto eliminado.');
      await recargar();
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el producto');
    }
  };

  return (
    <section className="admin-productos">
      <h2>Administración de Productos</h2>
      {mensaje && <p className="mensaje-exito">{mensaje}</p>}
      {error && <p className="error-mensaje">{error}</p>}

      <form onSubmit={handleSubmit} className="form-producto">
        <input
          name="codigo"
          placeholder="Código (ej. FR010)"
          value={form.codigo}
          onChange={handleChange}
          required
        />
        <input
          name="nombre"
          placeholder="Nombre del producto"
          value={form.nombre}
          onChange={handleChange}
          required
        />
        <input
          name="precio"
          type="number"
          min="1"
          placeholder="Precio"
          value={form.precio}
          onChange={handleChange}
          required
        />
        <input
          name="unidad"
          placeholder="Unidad (kilo, litro...)"
          value={form.unidad}
          onChange={handleChange}
        />
        <input
          name="stock"
          type="number"
          min="0"
          placeholder="Stock"
          value={form.stock}
          onChange={handleChange}
          required
        />
        <input
          name="stockCritico"
          type="number"
          min="0"
          placeholder="Stock crítico"
          value={form.stockCritico}
          onChange={handleChange}
          required
        />
        <select name="categoriaId" value={form.categoriaId} onChange={handleChange}>
          {categorias.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
        <input
          name="descripcion"
          placeholder="Descripción"
          value={form.descripcion}
          onChange={handleChange}
        />
        <button type="submit">{editandoId ? 'Guardar cambios' : 'Crear producto'}</button>
        {editandoId && (
          <button
            type="button"
            onClick={() => {
              setEditandoId(null);
              setForm(FORM_INICIAL);
            }}
          >
            Cancelar
          </button>
        )}
      </form>

      <table>
        <thead>
          <tr>
            <th>Código</th>
            <th>Nombre</th>
            <th>Categoría</th>
            <th>Precio</th>
            <th>Stock</th>
            <th>Estado</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {productos.map((p) => (
            <tr key={p.id || p.codigo}>
              <td>{p.codigo}</td>
              <td>{p.nombre}</td>
              <td>{p.categoriaNombre}</td>
              <td>${Number(p.precio).toLocaleString('es-CL')}</td>
              <td>{p.stock}</td>
              <td>{p.alertaStock ? 'Stock crítico' : 'Normal'}</td>
              <td>
                <button type="button" onClick={() => handleEditar(p)}>
                  Editar
                </button>
                {p.id != null && (
                  <button type="button" onClick={() => handleEliminar(p.id)}>
                    Eliminar
                  </button>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
