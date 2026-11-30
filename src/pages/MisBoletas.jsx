import { useEffect, useState } from 'react';
import { misBoletas, ESTADOS } from '../api/boletasApi';
import { formatoCLP } from '../utils/validaciones.js';

export default function MisBoletas() {
  const [boletas, setBoletas] = useState([]);
  const [error, setError] = useState(null);

  useEffect(() => {
    misBoletas().then(setBoletas).catch((e) => setError(e.message));
  }, []);

  return (
    <div className="container py-5">
      <h2 className="fw-bold mb-4">Mis boletas</h2>
      {error && <div className="alert alert-danger">{error}</div>}
      {!error && boletas.length === 0 && <p>Aún no tienes compras.</p>}
      {boletas.map((b) => (
        <div key={b.id} className="card mb-3 p-3">
          <div className="d-flex justify-content-between">
            <strong>Boleta N° {b.id}</strong>
            <span>{ESTADOS[b.estado] ?? b.estado}</span>
          </div>
          <div>Total: {formatoCLP(b.total)}</div>
        </div>
      ))}
    </div>
  );
}
