import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

// Decide a dónde va el usuario. Separado para poder probarlo sin navegador.
// Devuelve 'login', 'no-autorizado' o 'ok'.
export function decidirAcceso(usuario, roles) {
  if (!usuario) return 'login';
  if (roles && roles.length > 0 && !roles.includes(usuario.rol)) return 'no-autorizado';
  return 'ok';
}

export default function ProtectedRoute({ roles, children }) {
  const { usuario, cargando } = useAuth();
  const location = useLocation();

  if (cargando) return <p className="container py-5">Cargando sesión…</p>;

  const decision = decidirAcceso(usuario, roles);
  if (decision === 'login') {
    return <Navigate to="/login" replace state={{ desde: location.pathname }} />;
  }
  if (decision === 'no-autorizado') {
    return <Navigate to="/no-autorizado" replace />;
  }
  return children;
}
