import { useEffect, useState } from 'react';
import {
  actualizarProducto,
  crearProducto,
  eliminarProducto,
  listarCategorias,
  listarProductos,
} from '../api/catalogoApi';
import { formatoCLP } from '../utils/validaciones.js';
import { useAuth } from '../context/AuthContext.jsx';
import Modal from '../components/Modal.jsx';

const FORM_INICIAL = {
  codigo: '',
  nombre: '',
  descripcion: '',
  precio: '',
  unidad: 'kilo',
  stock: '20',
  stockCritico: '5',
  imagenUrl: '/img/manzana.jpg',
  categoriaId: '1',
};

export default function AdminProductos() {
  const { tieneRol } = useAuth();
  const esAdmin = tieneRol('ADMINISTRADOR');
  
  const [detalle, setDetalle] = useState(null);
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
    try {
      if (editandoId) {
        await actualizarProducto(editandoId, payload);
        setMensaje('Producto actualizado correctamente.');
      } else {
        await crearProducto(payload);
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
      stock: String(prod.stock ?? 20),
      stockCritico: String(prod.stockCritico ?? 5),
      imagenUrl: prod.imagenUrl || '/img/manzana.jpg',
      categoriaId: String(prod.categoriaId || 1),
    });
  };

  const handleEliminar = async (id) => {
    setMensaje('');
    setError('');
    try {
      await eliminarProducto(id);
      setMensaje('Producto eliminado.');
      await recargar();
    } catch (err) {
      setError(err.message || 'No se pudo eliminar el producto');
    }
  };

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">{esAdmin ? 'Administración de Productos' : 'Productos'}</h2>
      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {esAdmin && (
        <div className="card shadow-sm border-0 mb-4">
          <div className="card-body">
            <form onSubmit={handleSubmit} className="row g-3">
              <div className="col-md-2">
                <label className="form-label small fw-bold">Código</label>
                <input
                  name="codigo"
                  className="form-control"
                  placeholder="FR010"
                  value={form.codigo}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold">Nombre</label>
                <input
                  name="nombre"
                  className="form-control"
                  placeholder="Nombre del producto"
                  value={form.nombre}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-bold">Precio</label>
                <input
                  name="precio"
                  type="number"
                  min="1"
                  className="form-control"
                  value={form.precio}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-bold">Unidad</label>
                <input
                  name="unidad"
                  className="form-control"
                  value={form.unidad}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-bold">Categoría</label>
                <select
                  name="categoriaId"
                  className="form-select"
                  value={form.categoriaId}
                  onChange={handleChange}
                >
                  {categorias.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.nombre}
                    </option>
                  ))}
                </select>
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-bold">Stock</label>
                <input
                  name="stock"
                  type="number"
                  min="0"
                  className="form-control"
                  value={form.stock}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-2">
                <label className="form-label small fw-bold">Stock crítico</label>
                <input
                  name="stockCritico"
                  type="number"
                  min="0"
                  className="form-control"
                  value={form.stockCritico}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold">Descripción</label>
                <input
                  name="descripcion"
                  className="form-control"
                  placeholder="Descripción breve"
                  value={form.descripcion}
                  onChange={handleChange}
                />
              </div>
              <div className="col-md-4">
                <label className="form-label small fw-bold">Imagen URL</label>
                <input
                  name="imagenUrl"
                  className="form-control"
                  value={form.imagenUrl}
                  onChange={handleChange}
                />
              </div>
              <div className="col-12 d-flex gap-2">
                <button type="submit" className="btn btn-success">
                  {editandoId ? 'Guardar cambios' : 'Crear producto'}
                </button>
                {editandoId && (
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => {
                      setEditandoId(null);
                      setForm(FORM_INICIAL);
                    }}
                  >
                    Cancelar
                  </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="table-responsive">
        <table className="table table-hover align-middle">
          <thead className="table-light">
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
                <td>{p.codigo || p.id}</td>
                <td>{p.nombre}</td>
                <td>{p.categoriaNombre}</td>
                <td>{formatoCLP(p.precio)}</td>
                <td>{p.stock}</td>
                <td>
                  {p.stock <= 0 ? (
                    <span className="badge bg-danger">Sin stock</span>
                  ) : p.alertaStock ? (
                    <span className="badge bg-warning text-dark">Stock crítico</span>
                  ) : (
                    <span className="badge bg-success">Disponible</span>
                  )}
                </td>
                <td>
                  <div className="d-flex gap-2">
                    <button type="button" className="btn btn-sm btn-outline-success" onClick={() => setDetalle(p)}>
                      Ver detalle
                    </button>
                    {esAdmin && p.id != null && typeof p.id === 'number' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-primary"
                        onClick={() => handleEditar(p)}
                      >
                        Editar
                      </button>
                    )}
                    {esAdmin && p.id != null && typeof p.id === 'number' && (
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => handleEliminar(p.id)}
                      >
                        Eliminar
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal abierto={!!detalle} titulo="Detalle del producto" onCerrar={() => setDetalle(null)} grande={false}>
        {detalle && (
          <div>
            {detalle.imagen && <img src={detalle.imagen} alt={detalle.nombre} className="img-fluid rounded mb-3" />}
            <p className="mb-1"><strong>Código:</strong> {detalle.codigo || detalle.id}</p>
            <p className="mb-1"><strong>Nombre:</strong> {detalle.nombre}</p>
            <p className="mb-1"><strong>Categoría:</strong> {detalle.categoriaNombre}</p>
            <p className="mb-1"><strong>Precio:</strong> {formatoCLP(detalle.precio)}{detalle.unidad ? ` / ${detalle.unidad}` : ''}</p>
            <p className="mb-1"><strong>Stock:</strong> {detalle.stock} (crítico: {detalle.stockCritico})</p>
            <p className="mb-0"><strong>Descripción:</strong> {detalle.descripcion || 'Sin descripción'}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}