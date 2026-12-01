import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as authApi from '../api/authApi';
import { setAccessToken, setRenovarSesion, setSesionExpirada } from '../api/apiClient';

// Sólo el refresh token se guarda en localStorage (para sobrevivir a F5).
// El access token vive en memoria y la contraseña nunca se guarda.
const CLAVE_REFRESH = 'hh_refresh';

const AuthContext = createContext(null);

function leerRefresh() {
  try { return localStorage.getItem(CLAVE_REFRESH); } catch { return null; }
}
function guardarRefresh(valor) {
  try {
    if (valor) localStorage.setItem(CLAVE_REFRESH, valor);
    else localStorage.removeItem(CLAVE_REFRESH);
  } catch { /* modo privado: la sesión dura sólo esta pestaña */ }
}

// Compartida: evita que dos renovaciones simultáneas gasten el mismo refresh
let renovacionEnCurso = null;

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [cargando, setCargando] = useState(true);

  const limpiarSesion = useCallback(() => {
    setAccessToken(null);
    guardarRefresh(null);
    setUsuario(null);
  }, []);

  const renovar = useCallback(() => {
    if (!renovacionEnCurso) {
      renovacionEnCurso = (async () => {
        const refresh = leerRefresh();
        if (!refresh) return false;
        try {
          const datos = await authApi.refrescar(refresh);
          setAccessToken(datos.accessToken);
          guardarRefresh(datos.refreshToken);
          setUsuario(datos.usuario);
          return true;
        } catch {
          return false;
        }
      })().finally(() => { renovacionEnCurso = null; });
    }
    return renovacionEnCurso;
  }, []);

  // Conecta el cliente HTTP con este contexto
  useEffect(() => {
    setRenovarSesion(renovar);
    setSesionExpirada(limpiarSesion);
  }, [renovar, limpiarSesion]);

  // Restaura la sesión al cargar la página (F5)
  useEffect(() => {
    let cancelado = false;
    (async () => {
      if (leerRefresh()) {
        const ok = await renovar();
        if (!ok && !cancelado) limpiarSesion();
      }
      if (!cancelado) setCargando(false);
    })();
    return () => { cancelado = true; };
  }, [renovar, limpiarSesion]);

  const login = useCallback(async (email, password) => {
    const datos = await authApi.login(email, password);
    setAccessToken(datos.accessToken);
    guardarRefresh(datos.refreshToken);
    setUsuario(datos.usuario);
    return datos.usuario;
  }, []);

  const logout = useCallback(async () => {
    const refresh = leerRefresh();
    try {
      if (refresh) await authApi.cerrarSesion(refresh);
    } catch { /* si el servidor no responde, cerramos igual */ }
    limpiarSesion();
  }, [limpiarSesion]);

  const tieneRol = useCallback((...roles) => !!usuario && roles.includes(usuario.rol), [usuario]);

  const valor = useMemo(
    () => ({ usuario, rol: usuario?.rol ?? null, cargando, login, logout, tieneRol }),
    [usuario, cargando, login, logout, tieneRol]
  );

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
