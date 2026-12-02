import { describe, expect, it } from 'vitest';
import { decidirAcceso } from '../components/ProtectedRoute.jsx';

const ADMIN = ['ADMINISTRADOR'];
const ADMIN_Y_VENDEDOR = ['ADMINISTRADOR', 'VENDEDOR'];

describe('ProtectedRoute: restricciones por rol', () => {
  it('sin sesión manda al login', () => {
    expect(decidirAcceso(null, ADMIN)).toBe('login');
  });

  it('un vendedor en una página sólo de administrador va a "no autorizado"', () => {
    expect(decidirAcceso({ rol: 'VENDEDOR' }, ADMIN)).toBe('no-autorizado');
  });

  it('un vendedor sí entra a productos y órdenes', () => {
    expect(decidirAcceso({ rol: 'VENDEDOR' }, ADMIN_Y_VENDEDOR)).toBe('ok');
  });

  it('un cliente no entra al panel de administración', () => {
    expect(decidirAcceso({ rol: 'CLIENTE' }, ADMIN_Y_VENDEDOR)).toBe('no-autorizado');
  });

  it('el administrador entra a todo', () => {
    expect(decidirAcceso({ rol: 'ADMINISTRADOR' }, ADMIN)).toBe('ok');
    expect(decidirAcceso({ rol: 'ADMINISTRADOR' }, ADMIN_Y_VENDEDOR)).toBe('ok');
  });
});
