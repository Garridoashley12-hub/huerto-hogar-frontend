import React, { useEffect, useMemo, useState } from 'react';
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
  const cart = useCart();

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
      const coincideCat =
        categoriaActiva === 'Todas' ||
        (p.categoriaNombre || p.categoria || '').toLowerCase() === categoriaActiva.toLowerCase();
      const coincideTexto =
        !q ||
        (p.nombre || '').toLowerCase().includes(q) ||
        (p.codigo || '').toLowerCase().includes(q);
      return coincideCat && coincideTexto;
    });
  }, [productos, categoriaActiva, busqueda]);

  const handleAdd = (prod) => {
    if (typeof cart?.addItem === 'function') {
      cart.addItem(prod, 1);
    } else if (typeof cart?.agregarProducto === 'function') {
      cart.agregarProducto(prod);
    }
  };

  return (
    <section className="home-catalogo">
      <div className="catalogo-controles">
        <input
          type="search"
          placeholder="Buscar por nombre o código..."
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
          aria-label="Buscar productos"
        />
        <div className="catalogo-categorias">
          <button
            type="button"
            className={categoriaActiva === 'Todas' ? 'activo' : ''}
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
                className={categoriaActiva === nombreCat ? 'activo' : ''}
                onClick={() => setCategoriaActiva(nombreCat)}
              >
                {nombreCat}
              </button>
            );
          })}
        </div>
      </div>

      {cargando && <p>Cargando catálogo...</p>}
      {error && <p className="error-mensaje">{error}</p>}

      {!cargando && productosFiltrados.length === 0 && (
        <p>No se encontraron productos para el filtro seleccionado.</p>
      )}

      <div className="catalogo-grid">
        {productosFiltrados.map((prod) => (
          <ProductCard
            key={prod.codigo || prod.id}
            producto={prod}
            onAddToCart={handleAdd}
          />
        ))}
      </div>
    </section>
  );
}
