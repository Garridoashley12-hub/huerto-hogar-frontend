import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import Modal from '../components/Modal.jsx'
import { esCorreoValido, validarRUN, esPasswordValida } from '../utils/validaciones.js'
import { regionesYcomunas } from '../data/regiones.js'
import { listarUsuarios, crearUsuario, actualizarUsuario, eliminarUsuario, ROLES } from '../api/usuariosApi'
import { useAuth } from '../context/AuthContext.jsx'

const vacio = { rut: '', nombre: '', apellido: '', email: '', password: '', rol: 'CLIENTE', region: '', comuna: '', direccion: '' }

export default function AdminUsuarios() {
  const { usuario: yo } = useAuth()
  const [lista, setLista] = useState([])
  const [form, setForm] = useState(vacio)
  const [editandoId, setEditandoId] = useState(null)
  const [abierto, setAbierto] = useState(false)
  const [error, setError] = useState(null)
  const [mensaje, setMensaje] = useState(null)

  const cargar = () => listarUsuarios().then(setLista).catch((e) => setError(e.message))
  useEffect(() => { cargar() }, [])

  const set = (c) => (e) => setForm({ ...form, [c]: e.target.value, ...(c === 'region' ? { comuna: '' } : {}) })
  const comunas = regionesYcomunas.find((r) => r.region === form.region)?.comunas ?? []
  const rutMal = form.rut && !validarRUN(form.rut)
  const correoMal = form.email && !esCorreoValido(form.email)
  // Al crear la contraseña es obligatoria; al editar, si va vacía se conserva la anterior.
  const passMal = form.password ? !esPasswordValida(form.password) : editandoId === null

  const nuevo = () => { setForm(vacio); setEditandoId(null); setError(null); setAbierto(true) }
  const editar = (u) => {
    const region = regionesYcomunas.find((r) => r.comunas.includes(u.comuna))?.region || ''
    setForm({ ...vacio, rut: u.rut, nombre: u.nombre, apellido: u.apellido, email: u.email, rol: u.rol, region, comuna: region ? u.comuna : '', direccion: u.direccion || '' })
    setEditandoId(u.id)
    setError(null)
    setAbierto(true)
  }

  const eliminar = async (u) => {
    if (!confirm(`¿Eliminar a ${u.nombre} ${u.apellido}?`)) return
    setError(null)
    try {
      await eliminarUsuario(u.id)
      setMensaje('Usuario eliminado.')
      cargar()
    } catch (e) {
      setError(e.message) // ej.: "No puedes eliminar tu propio usuario"
    }
  }

  const enviar = async (e) => {
    e.preventDefault()
    if (rutMal || correoMal || passMal) return
    setError(null)
    const datos = {
      rut: form.rut.replace(/[.\-\s]/g, '').toUpperCase(),
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      email: form.email.trim(),
      password: form.password || null,
      rol: form.rol,
      direccion: form.direccion.trim() || null,
      comuna: form.comuna || null,
    }
    try {
      if (editandoId === null) await crearUsuario(datos)
      else await actualizarUsuario(editandoId, datos)
      setMensaje(editandoId === null ? 'Usuario creado.' : 'Usuario actualizado.')
      setAbierto(false)
      cargar()
    } catch (e2) {
      setError(e2.status === 409 ? 'El correo o el RUN ya están registrados.' : e2.message)
    }
  }

  return (
    <div className="container py-5">
      <Link to="/admin" className="text-success text-decoration-none small">← Dashboard</Link>
      <div className="d-flex justify-content-between flex-wrap align-items-center pt-3 pb-2 mb-3 border-bottom">
        <h1 className="h2">Gestión de Usuarios</h1>
        <button className="btn btn-success" onClick={nuevo}>+ Agregar Nuevo Usuario</button>
      </div>

      {mensaje && <div className="alert alert-success">{mensaje}</div>}
      {error && !abierto && <div className="alert alert-danger">{error}</div>}

      <div className="table-responsive">
        <table className="table table-striped table-hover align-middle">
          <thead className="table-dark">
            <tr><th>RUN</th><th>Nombre</th><th>Correo</th><th>Rol</th><th>Acciones</th></tr>
          </thead>
          <tbody>
            {lista.map((u) => (
              <tr key={u.id}>
                <td>{u.rut}</td>
                <td>{u.nombre} {u.apellido}</td>
                <td>{u.email}</td>
                <td><span className="badge bg-secondary">{ROLES[u.rol] ?? u.rol}</span></td>
                <td>
                  <button className="btn btn-sm btn-warning me-1" onClick={() => editar(u)}>Editar</button>
                  {yo?.id !== u.id && (
                    <button className="btn btn-sm btn-danger" onClick={() => eliminar(u)}>Eliminar</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal abierto={abierto} titulo={editandoId === null ? 'Registrar Nuevo Usuario' : 'Editar Usuario'} onCerrar={() => setAbierto(false)}>
        <form onSubmit={enviar}>
          {error && <div className="alert alert-danger">{error}</div>}
          <div className="row g-3">
            <div className="col-md-6">
              <label className="form-label">RUN *</label>
              <input className={`form-control ${rutMal ? 'is-invalid' : ''}`} placeholder="19011022K" required value={form.rut} onChange={set('rut')} />
              <div className="invalid-feedback">Ingrese un RUN válido (Módulo 11), sin puntos ni guion.</div>
            </div>
            <div className="col-md-6">
              <label className="form-label">Rol *</label>
              <select className="form-select" required value={form.rol} onChange={set('rol')}>
                <option value="CLIENTE">Cliente</option>
                <option value="VENDEDOR">Vendedor</option>
                <option value="ADMINISTRADOR">Administrador</option>
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Nombre *</label>
              <input className="form-control" required minLength="3" maxLength="80" value={form.nombre} onChange={set('nombre')} />
            </div>
            <div className="col-md-6">
              <label className="form-label">Apellido *</label>
              <input className="form-control" required minLength="3" maxLength="80" value={form.apellido} onChange={set('apellido')} />
            </div>
            <div className="col-md-6">
              <label className="form-label">Correo Electrónico *</label>
              <input type="email" className={`form-control ${correoMal ? 'is-invalid' : ''}`} required maxLength="100" value={form.email} onChange={set('email')} />
              <div className="invalid-feedback">Ingrese un correo válido (@duoc.cl, @profesor.duoc.cl o @gmail.com).</div>
            </div>
            <div className="col-md-6">
              <label className="form-label">Contraseña {editandoId === null ? '*' : '(vacía = no cambia)'}</label>
              <input type="password" className={`form-control ${form.password && passMal ? 'is-invalid' : ''}`} value={form.password} onChange={set('password')} autoComplete="new-password" />
              <div className="invalid-feedback">Entre 4 y 10 caracteres.</div>
            </div>
            <div className="col-md-6">
              <label className="form-label">Región</label>
              <select className="form-select" value={form.region} onChange={set('region')}>
                <option value="">Seleccione Región...</option>
                {regionesYcomunas.map((r) => <option key={r.region}>{r.region}</option>)}
              </select>
            </div>
            <div className="col-md-6">
              <label className="form-label">Comuna</label>
              <select className="form-select" value={form.comuna} onChange={set('comuna')} disabled={!form.region}>
                <option value="">Seleccione Comuna...</option>
                {comunas.map((c) => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div className="col-12">
              <label className="form-label">Dirección</label>
              <input className="form-control" maxLength="200" value={form.direccion} onChange={set('direccion')} />
            </div>
          </div>
          <div className="text-end mt-4">
            <button type="button" className="btn btn-secondary me-2" onClick={() => setAbierto(false)}>Cancelar</button>
            <button type="submit" className="btn btn-success" disabled={passMal}>Guardar</button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
