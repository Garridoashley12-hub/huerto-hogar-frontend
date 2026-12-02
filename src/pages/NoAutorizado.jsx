import { Link } from 'react-router-dom';

export default function NoAutorizado() {
  return (
    <div className="container py-5 text-center">
      <h2 className="fw-bold">No autorizado</h2>
      <p className="text-secondary">Tu rol no tiene acceso a esta sección.</p>
      <Link to="/" className="btn btn-success">Volver a la tienda</Link>
    </div>
  );
}
