import { useState } from 'react'
import {
  AlertTriangle,
  ArrowLeftRight,
  BarChart3,
  CheckCircle2,
  Home,
  Package,
  Pencil,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
} from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import type { NavItem } from '@/components/AppShell'
import { Modal } from '@/components/Modal'
import { useInventory } from '@/context/useInventory'
import type { RolUsuario, Usuario } from '@/types'

const ADMIN_NAV: NavItem[] = [
  { id: 'panel', label: 'Panel General', icon: <Home size={17} /> },
  {
    id: 'inventario',
    label: 'Gestión de Inventario (608, 609, Redes)',
    icon: <Package size={17} />,
  },
  { id: 'prestamos', label: 'Préstamos & Devoluciones', icon: <ArrowLeftRight size={17} /> },
  { id: 'usuarios', label: 'Usuarios y Roles', icon: <Users size={17} /> },
  { id: 'auditoria', label: 'Trazabilidad & Auditoría', icon: <Search size={17} /> },
  { id: 'reportes', label: 'Reportes & Analítica', icon: <BarChart3 size={17} /> },
  { id: 'configuracion', label: 'Configuración de Sistema', icon: <Settings size={17} /> },
]

export function AdminDashboard() {
  const {
    auditoria,
    elementos,
    existencias,
    ubicaciones,
    prestamos,
    usuarios,
    novedades,
    crearElemento,
    crearUsuario,
    actualizarRolUsuario,
    eliminarUsuario,
    showToast,
  } = useInventory()

  const [activeNav, setActiveNav] = useState('panel')
  const [search, setSearch] = useState('')
  const [ubicacionFilter, setUbicacionFilter] = useState<string>('Todas')

  // Modal Crear / Editar Usuario
  const [editingUser, setEditingUser] = useState<Usuario | null>(null)
  const [editRole, setEditRole] = useState<RolUsuario>('Instructor')
  const [newUserOpen, setNewUserOpen] = useState(false)
  const [newUserName, setNewUserName] = useState('')
  const [newUserEmail, setNewUserEmail] = useState('')
  const [newUserRole, setNewUserRole] = useState<RolUsuario>('Instructor')

  // Modal Nuevo Elemento
  const [newItemOpen, setNewItemOpen] = useState(false)
  const [itemCodigo, setItemCodigo] = useState('')
  const [itemNombre, setItemNombre] = useState('')
  const [itemCategoria, setItemCategoria] = useState<
    'Herramientas' | 'Equipos' | 'Material de Consumo' | 'Kits de Redes'
  >('Equipos')
  const [itemUbicacion, setItemUbicacion] = useState<Ubicacion>('Centro de Acopio')
  const [itemCantidad, setItemCantidad] = useState(5)

  const totalRecursosBase = 2840 + (elementos.length - 8)
  const prestamosActivosCount = 142 + (prestamos.filter((p) => p.estado === 'Activo').length - 6)
  const novedadesHoyCount = 5 + Math.max(0, novedades.length - 2)

  const filteredAudit = auditoria.filter((row) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      row.usuario.toLowerCase().includes(q) ||
      row.recurso.toLowerCase().includes(q) ||
      row.ubicacion.toLowerCase().includes(q) ||
      row.accion.toLowerCase().includes(q)
    )
  })

  const filteredElementos = elementos.filter((el) => {
    const matchUb = ubicacionFilter === 'Todas' || el.ubicacion === ubicacionFilter
    const q = search.trim().toLowerCase()
    const matchQ =
      !q || el.nombre.toLowerCase().includes(q) || el.codigo.toLowerCase().includes(q)
    return matchUb && matchQ
  })

  const roleBadgeClass = (rol: RolUsuario) => {
    if (rol === 'Admin') return 'badge badge-blue'
    if (rol === 'Almacenista') return 'badge badge-green'
    return 'badge badge-amber'
  }

  const handleSaveRole = () => {
    if (!editingUser) return
    actualizarRolUsuario(editingUser.id, editRole)
    setEditingUser(null)
  }

  const handleCreateUser = () => {
    if (!newUserName.trim() || !newUserEmail.trim()) return
    crearUsuario({
      nombre: newUserName.trim(),
      email: newUserEmail.trim(),
      rol: newUserRole,
    })
    setNewUserName('')
    setNewUserEmail('')
    setNewUserRole('Instructor')
    setNewUserOpen(false)
  }

  const handleCreateItem = () => {
    if (!itemCodigo.trim() || !itemNombre.trim()) return
    crearElemento({
      codigo: itemCodigo.trim().toUpperCase(),
      nombre: itemNombre.trim(),
      categoria: itemCategoria,
      ubicacion: itemUbicacion,
      cantidad: Number(itemCantidad) || 1,
      stockMinimo: 3,
      estado: 'Disponible',
    })
    setItemCodigo('')
    setItemNombre('')
    setItemCantidad(5)
    setNewItemOpen(false)
  }

  return (
    <AppShell
      navItems={ADMIN_NAV}
      activeNav={activeNav}
      onSelectNav={setActiveNav}
      topbarTitle="Header"
      topbarSubtitle="Dashboard de Administración General"
      pageTitle={activeNav === 'panel' ? 'Admin View' : undefined}
      searchPlaceholder="Buscar en auditoría o inventario..."
      searchValue={search}
      onSearchChange={
        activeNav === 'inventario' || activeNav === 'auditoria' ? setSearch : undefined
      }
    >
      {activeNav === 'panel' && (
        <>
          {/* 4 KPI Cards exactas al mockup */}
          <div className="kpi-grid-4">
            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#eff6ff', color: '#2563eb' }}
                >
                  <Package size={18} />
                </span>
                <span>Total Recursos</span>
              </div>
              <div className="kpi-value-stack">
                <span className="kpi-value">{totalRecursosBase.toLocaleString('en-US')}</span>
                <span className="kpi-sub">Elementos | 4 Ubicaciones</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#ecfdf5', color: '#16a34a' }}
                >
                  <ArrowLeftRight size={18} />
                </span>
                <span>Préstamos Activos</span>
              </div>
              <div className="kpi-value-stack">
                <span className="kpi-value">{prestamosActivosCount}</span>
                <span className="kpi-sub">en Curso | 18 Vencidos (Alerta)</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#eef8e8', color: '#39a900' }}
                >
                  <CheckCircle2 size={18} />
                </span>
                <span>Disponibilidad Global</span>
              </div>
              <div className="kpi-value-stack">
                <span className="kpi-value">84.5%</span>
                <span className="kpi-sub">Equipos</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#fef2f2', color: '#dc2626' }}
                >
                  <AlertTriangle size={18} />
                </span>
                <span>Novedades / Daños</span>
              </div>
              <div className="kpi-value-stack">
                <span className="kpi-value">{novedadesHoyCount}</span>
                <span className="kpi-sub">Reportadas hoy</span>
              </div>
            </div>
          </div>

          {/* Grid principal: Trazabilidad izquierda + Gráfica y Control de Roles derecha */}
          <div className="dashboard-split">
            <section className="card">
              <div className="card-header">
                <h3 className="card-title">Trazabilidad y Auditoría en Tiempo Real</h3>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveNav('auditoria')}
                >
                  Ver todo
                </button>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Fecha/Hora</th>
                      <th>Usuario</th>
                      <th>Acción</th>
                      <th>Recurso</th>
                      <th>Ubicación</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredAudit.slice(0, 10).map((row) => (
                      <tr key={row.id}>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          {row.fecha} {row.hora}
                        </td>
                        <td>{row.usuario}</td>
                        <td>{row.accion}</td>
                        <td>{row.recurso}</td>
                        <td>{row.ubicacion}</td>
                        <td>
                          <span
                            className={`badge ${
                              row.estado === 'Aprobado'
                                ? 'badge-green'
                                : row.estado === 'Alerta'
                                  ? 'badge-red'
                                  : 'badge-amber'
                            }`}
                          >
                            {row.estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <div className="stack-col">
              {/* Distribución por Ubicación */}
              <section className="card">
                <div className="card-header">
                  <h3 className="card-title">Distribución por Ubicación</h3>
                </div>
                <div>
                  {ubicaciones.map((loc) => {
                    const total = existencias
                      .filter(e => e.id_ubicacion === loc.id_ubicacion)
                      .reduce((sum, e) => sum + e.cantidad_disponible, 0)
                    const max = Math.max(...ubicaciones.map(u =>
                      existencias.filter(e => e.id_ubicacion === u.id_ubicacion)
                        .reduce((s, e) => s + e.cantidad_disponible, 0)
                    ), 1)
                    const widthPct = Math.min(100, Math.round((total / max) * 100))
                    return (
                      <div key={loc.id_ubicacion} className="bar-row">
                        <span className="bar-label">{loc.nombre}</span>
                        <div className="bar-track">
                          <div className="bar-fill" style={{ width: `${widthPct}%` }} />
                          <span className="bar-value">{total.toLocaleString('en-US')}</span>
                        </div>
                      </div>
                    )
                  })}
                  <div className="bar-axis">
                    <span>0</span>
                    <span>200</span>
                    <span>400</span>
                    <span>600</span>
                    <span>800</span>
                    <span>1,000</span>
                    <span>1,200</span>
                    <span>1,400</span>
                  </div>
                </div>
              </section>

              {/* Control de Roles & Usuarios Activos */}
              <section className="card">
                <div className="card-header">
                  <h3 className="card-title">Control de Roles &amp; Usuarios Activos</h3>
                  <button
                    type="button"
                    className="btn btn-primary btn-sm"
                    onClick={() => setNewUserOpen(true)}
                  >
                    <Plus size={14} />
                    Nuevo
                  </button>
                </div>
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>User</th>
                        <th>Role</th>
                        <th style={{ textAlign: 'right' }}>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {usuarios.map((u) => (
                        <tr key={u.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                              <span
                                className="avatar-circle"
                                style={{
                                  width: 26,
                                  height: 26,
                                  fontSize: 10.5,
                                  backgroundColor: u.avatarColor,
                                }}
                              >
                                {u.iniciales}
                              </span>
                              <span style={{ fontWeight: 500 }}>{u.nombre}</span>
                            </div>
                          </td>
                          <td>
                            <span className={roleBadgeClass(u.rol)}>{u.rolLabel}</span>
                          </td>
                          <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              title="Editar rol"
                              onClick={() => {
                                setEditingUser(u)
                                setEditRole(u.rol)
                              }}
                            >
                              <Pencil size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              title="Eliminar usuario"
                              onClick={() => eliminarUsuario(u.id)}
                            >
                              <Trash2 size={14} color="#dc2626" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </div>
          </div>
        </>
      )}

      {activeNav === 'inventario' && (
        <section className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Gestión de Inventario (608, 609, Redes)</h3>
              <p style={{ margin: '4px 0 0', fontSize: 12.5, color: 'var(--text-muted)' }}>
                Control centralizado de elementos por ambiente y Centro de Acopio
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setNewItemOpen(true)}
            >
              <Plus size={16} />
              Registrar Elemento
            </button>
          </div>

          <div className="tabs-row">
            {['Todas', 'Centro de Acopio', 'Ambiente 608', 'Ambiente 609', 'Taller de Redes'].map(
              (ub) => (
                <button
                  key={ub}
                  type="button"
                  className={`tab-pill ${ubicacionFilter === ub ? 'active' : ''}`}
                  onClick={() => setUbicacionFilter(ub)}
                >
                  {ub}
                </button>
              )
            )}
          </div>

          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Recurso / Equipo</th>
                  <th>Categoría</th>
                  <th>Ubicación</th>
                  <th>Cantidad</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredElementos.map((el) => (
                  <tr key={el.id}>
                    <td style={{ fontWeight: 600 }}>{el.codigo}</td>
                    <td>{el.nombre}</td>
                    <td>{el.categoria}</td>
                    <td>{el.ubicacion}</td>
                    <td>{el.cantidad}</td>
                    <td>
                      <span
                        className={`badge ${
                          el.estado === 'Disponible'
                            ? 'badge-green'
                            : el.estado === 'Prestado'
                              ? 'badge-blue'
                              : 'badge-red'
                        }`}
                      >
                        {el.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeNav === 'prestamos' && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Préstamos &amp; Devoluciones Globales</h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID Préstamo</th>
                  <th>Recurso / Kit</th>
                  <th>Solicitante</th>
                  <th>Ubicación</th>
                  <th>Entrega</th>
                  <th>Devolución Prevista</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {prestamos.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.codigoPrestamo}</td>
                    <td>{p.recursoNombre}</td>
                    <td>
                      <div>{p.recibe}</div>
                      <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                        Ficha {p.ficha}
                      </div>
                    </td>
                    <td>{p.ubicacion}</td>
                    <td>{p.fecha_entrega}</td>
                    <td>{p.fecha_prevista_devolucion}</td>
                    <td>
                      <span
                        className={`badge ${
                          p.estado === 'Cerrado'
                            ? 'badge-green'
                            : p.estado === 'Novedad'
                              ? 'badge-red'
                              : 'badge-amber'
                        }`}
                      >
                        {p.estadoVisual}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeNav === 'usuarios' && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Usuarios y Roles del Sistema</h3>
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => setNewUserOpen(true)}
            >
              <Plus size={16} />
              Crear Usuario
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Usuario</th>
                  <th>Correo institucional</th>
                  <th>Cargo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th style={{ textAlign: 'right' }}>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {usuarios.map((u) => (
                  <tr key={u.id}>
                    <td style={{ fontWeight: 600 }}>{u.nombre}</td>
                    <td>{u.email}</td>
                    <td>{u.cargo}</td>
                    <td>
                      <span className={roleBadgeClass(u.rol)}>{u.rolLabel}</span>
                    </td>
                    <td>
                      <span className="badge badge-green">{u.estado}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => {
                          setEditingUser(u)
                          setEditRole(u.rol)
                        }}
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        type="button"
                        className="btn btn-ghost btn-sm"
                        onClick={() => eliminarUsuario(u.id)}
                      >
                        <Trash2 size={14} color="#dc2626" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeNav === 'auditoria' && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Trazabilidad &amp; Auditoría Completa</h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Fecha/Hora</th>
                  <th>Usuario</th>
                  <th>Acción</th>
                  <th>Recurso</th>
                  <th>Ubicación</th>
                  <th>Detalle</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {filteredAudit.map((row) => (
                  <tr key={row.id}>
                    <td>
                      {row.fecha} {row.hora}
                    </td>
                    <td>{row.usuario}</td>
                    <td>{row.accion}</td>
                    <td>{row.recurso}</td>
                    <td>{row.ubicacion}</td>
                    <td>{row.detalle}</td>
                    <td>
                      <span
                        className={`badge ${
                          row.estado === 'Aprobado'
                            ? 'badge-green'
                            : row.estado === 'Alerta'
                              ? 'badge-red'
                              : 'badge-amber'
                        }`}
                      >
                        {row.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeNav === 'reportes' && (
        <div className="stack-col">
          <section className="card">
            <div className="card-header">
              <h3 className="card-title">Reportes &amp; Analítica de Inventario</h3>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => showToast('Reporte consolidado exportado en formato CSV')}
              >
                Exportar Reporte CSV
              </button>
            </div>
            <div className="kpi-grid-3" style={{ marginBottom: 0 }}>
              <div className="kpi-card">
                <div className="kpi-top">Rotación Mensual</div>
                <div className="kpi-value">92%</div>
                <div className="kpi-sub">Kits de Redes con mayor demanda</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-top">Cumplimiento de Devolución</div>
                <div className="kpi-value">87.4%</div>
                <div className="kpi-sub">Entregas puntuales antes de 17:30</div>
              </div>
              <div className="kpi-card">
                <div className="kpi-top">Fichas Activas</div>
                <div className="kpi-value">14</div>
                <div className="kpi-sub">Ambientes 608, 609 y Taller Redes</div>
              </div>
            </div>
          </section>
        </div>
      )}

      {activeNav === 'configuracion' && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Configuración de Sistema</h3>
          </div>
          <div style={{ display: 'grid', gap: 14, maxWidth: 520 }}>
            <div className="form-group">
              <label className="form-label">Centro de Formación</label>
              <input
                type="text"
                className="form-control"
                defaultValue="SENA - Centro de Acopio Redes y Telecomunicaciones"
              />
            </div>
            <div className="form-group">
              <label className="form-label">Hora límite de devolución diaria</label>
              <input type="text" className="form-control" defaultValue="17:30" />
            </div>
            <div>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => showToast('Parámetros del sistema actualizados')}
              >
                Guardar configuración
              </button>
            </div>
          </div>
        </section>
      )}

      {/* Modal Editar Rol */}
      <Modal
        open={Boolean(editingUser)}
        title={`Editar rol de ${editingUser?.nombre ?? ''}`}
        onClose={() => setEditingUser(null)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setEditingUser(null)}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSaveRole}>
              Guardar cambios
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Rol asignado</label>
          <select
            className="form-control"
            value={editRole}
            onChange={(e) => setEditRole(e.target.value as RolUsuario)}
          >
            <option value="Admin">Administrador</option>
            <option value="Almacenista">Encargado de Acopio</option>
            <option value="Instructor">Instructor</option>
          </select>
        </div>
      </Modal>

      {/* Modal Nuevo Usuario */}
      <Modal
        open={newUserOpen}
        title="Registrar Nuevo Usuario"
        onClose={() => setNewUserOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setNewUserOpen(false)}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleCreateUser}>
              Crear Usuario
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Nombre completo</label>
          <input
            type="text"
            className="form-control"
            placeholder="Ej. María Gómez"
            value={newUserName}
            onChange={(e) => setNewUserName(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Correo electrónico</label>
          <input
            type="email"
            className="form-control"
            placeholder="usuario@sena.edu.co"
            value={newUserEmail}
            onChange={(e) => setNewUserEmail(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Rol</label>
          <select
            className="form-control"
            value={newUserRole}
            onChange={(e) => setNewUserRole(e.target.value as RolUsuario)}
          >
            <option value="Admin">Administrador</option>
            <option value="Almacenista">Encargado de Acopio</option>
            <option value="Instructor">Instructor</option>
          </select>
        </div>
      </Modal>

      {/* Modal Nuevo Elemento */}
      <Modal
        open={newItemOpen}
        title="Registrar Elemento de Inventario"
        onClose={() => setNewItemOpen(false)}
        footer={
          <>
            <button type="button" className="btn btn-secondary" onClick={() => setNewItemOpen(false)}>
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleCreateItem}>
              Guardar Elemento
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Código interno</label>
          <input
            type="text"
            className="form-control"
            placeholder="Ej. KIT-RED-09"
            value={itemCodigo}
            onChange={(e) => setItemCodigo(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Nombre del recurso</label>
          <input
            type="text"
            className="form-control"
            placeholder="Ej. Kit Ponchadora y Probador"
            value={itemNombre}
            onChange={(e) => setItemNombre(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Categoría</label>
          <select
            className="form-control"
            value={itemCategoria}
            onChange={(e) =>
              setItemCategoria(
                e.target.value as
                  | 'Herramientas'
                  | 'Equipos'
                  | 'Material de Consumo'
                  | 'Kits de Redes'
              )
            }
          >
            <option value="Herramientas">Herramientas</option>
            <option value="Equipos">Equipos</option>
            <option value="Material de Consumo">Material de Consumo</option>
            <option value="Kits de Redes">Kits de Redes</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Ubicación</label>
          <select
            className="form-control"
            value={itemUbicacion}
            onChange={(e) => setItemUbicacion(e.target.value as Ubicacion)}
          >
            <option value="Centro de Acopio">Centro de Acopio</option>
            <option value="Ambiente 608">Ambiente 608</option>
            <option value="Ambiente 609">Ambiente 609</option>
            <option value="Taller de Redes">Taller de Redes</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Cantidad</label>
          <input
            type="number"
            min={1}
            className="form-control"
            value={itemCantidad}
            onChange={(e) => setItemCantidad(Number(e.target.value))}
          />
        </div>
      </Modal>
    </AppShell>
  )
}
