import { useEffect, useMemo, useState } from 'react';
import { listarCategorias, listarProductos } from '../api/catalogoApi';
import ProductCard from '../components/ProductCard';
import { useCart } from '../context/CartContext';

export default function Home() {
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [categoriaActiva, setCategoriaActiva] = useState('Todas');
  const [busqueda, setBusqueda] = useState('');
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const { agregar } = useCart();

  useEffect(() => {
    let activo = true;
    async function cargarCatalogo() {
      setCargando(true);
      setError('');
      try {
        const [prods, cats] = await Promise.all([listarProductos(), listarCategorias()]);
        if (!activo) return;
        setProductos(prods);
        setCategorias(cats);
      } catch (err) {
        if (!activo) return;
        setError(err.message || 'No se pudo cargar el catálogo');
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargarCatalogo();
    return () => {
      activo = false;
    };
  }, []);

  const productosFiltrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return productos.filter((p) => {
      const catProd = (p.categoriaNombre || p.categoria || '').toLowerCase();
      const coincideCat = categoriaActiva === 'Todas' || catProd === categoriaActiva.toLowerCase();
      const coincideTexto =
        !q ||
        (p.nombre || '').toLowerCase().includes(q) ||
        String(p.codigo || p.id || '').toLowerCase().includes(q);
      return coincideCat && coincideTexto;
    });
  }, [productos, categoriaActiva, busqueda]);

  return (
    <div className="container py-5">
      <section className="text-center mx-auto mb-5">
        <h1 className="display-4 fw-bold text-dark mb-3">
          Sabor y frescura <span className="text-success">de origen local</span>
        </h1>
        <p className="lead text-secondary mb-4">
          Productos orgánicos del campo directamente a la puerta de tu hogar.
        </p>
      </section>

      <div className="row justify-content-center mb-4">
        <div className="col-md-6">
          <input
            type="search"
            className="form-control"
            placeholder="Buscar producto por nombre o código..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            aria-label="Buscar productos"
          />
        </div>
      </div>

      <div className="mb-4 text-center">
        <h5 className="fw-bold mb-3 text-secondary">Categorías</h5>
        <div className="d-flex flex-wrap justify-content-center">
          <button
            type="button"
            className={`btn btn-sm me-2 mb-2 ${
              categoriaActiva === 'Todas' ? 'btn-success' : 'btn-outline-success'
            }`}
            onClick={() => setCategoriaActiva('Todas')}
          >
            Todas
          </button>
          {categorias.map((c) => {
            const nombreCat = typeof c === 'string' ? c : c.nombre;
            return (
              <button
                key={c.id ?? nombreCat}
                type="button"
                className={`btn btn-sm me-2 mb-2 ${
                  categoriaActiva === nombreCat ? 'btn-success' : 'btn-outline-success'
                }`}
                onClick={() => setCategoriaActiva(nombreCat)}
              >
                {nombreCat}
              </button>
            );
          })}
        </div>
      </div>

      {cargando && <p className="text-center text-secondary">Cargando catálogo...</p>}
      {error && <div className="alert alert-danger text-center">{error}</div>}

      {!cargando && productosFiltrados.length === 0 && (
        <p className="text-center text-secondary">
          No se encontraron productos para el filtro seleccionado.
        </p>
      )}

      <div className="row g-4">
        {productosFiltrados.map((prod) => (
          <ProductCard
            key={prod.codigo || prod.id}
            producto={prod}
            onAgregar={agregar}
          />
        ))}
      </div>
    </div>
  );
}
