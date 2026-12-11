import { useState } from 'react'
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeftRight,
  Bell,
  Boxes,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  History,
  Info,
  Plus,
  RotateCcw,
  Warehouse,
  X,
} from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import type { NavItem } from '@/components/AppShell'
import { Modal } from '@/components/Modal'
import { useInventory } from '@/context/useInventory'
import type { Elemento, Ubicacion } from '@/types'

const ENCARGADO_NAV: NavItem[] = [
  { id: 'acopio', label: 'Centro de Acopio', icon: <Warehouse size={17} /> },
  { id: 'nuevo_prestamo', label: 'Registrar Préstamo', icon: <ClipboardList size={17} /> },
  {
    id: 'devolucion',
    label: 'Registrar Devolución / Novedad',
    icon: <RotateCcw size={17} />,
  },
  { id: 'existencias', label: 'Inventario & Existencias', icon: <Boxes size={17} /> },
  {
    id: 'consumo',
    label: 'Entradas y Salidas de Consumo',
    icon: <ArrowLeftRight size={17} />,
  },
  { id: 'historial', label: 'Historial de Préstamos', icon: <History size={17} /> },
  { id: 'vencimientos', label: 'Alertas de Vencimiento', icon: <AlertTriangle size={17} /> },
]

const STOCK_SUMMARY = [
  {
    categoria: 'Herramientas' as const,
    cantidad: 80,
    porcentaje: 82,
    status: 'Disponible',
    color: '#39a900',
    badgeClass: 'badge badge-green',
  },
  {
    categoria: 'Equipos' as const,
    cantidad: 27,
    porcentaje: 38,
    status: 'Bajo Stock',
    color: '#f59e0b',
    badgeClass: 'badge badge-amber',
  },
  {
    categoria: 'Material de Consumo' as const,
    cantidad: 50,
    porcentaje: 64,
    status: 'En Préstamo',
    color: '#0284c7',
    badgeClass: 'badge badge-blue',
  },
  {
    categoria: 'Kits de Redes' as const,
    cantidad: 21,
    porcentaje: 75,
    status: 'Disponible',
    color: '#39a900',
    badgeClass: 'badge badge-green',
  },
]

export function EncargadoDashboard() {
  const {
    elementos,
    prestamos,
    solicitudesConsumo,
    novedades,
    registrarPrestamo,
    registrarDevolucion,
    despacharSolicitudConsumo,
    descartarNovedades,
  } = useInventory()

  const [activeNav, setActiveNav] = useState('acopio')
  const [search, setSearch] = useState('')
  const [showAllLoans, setShowAllLoans] = useState(false)
  const [selectedCat, setSelectedCat] = useState<Elemento['categoria'] | 'Todas'>('Todas')

  // Modal Nuevo Préstamo
  const [loanModalOpen, setLoanModalOpen] = useState(false)
  const [loanElementoId, setLoanElementoId] = useState<number>(elementos[0]?.id ?? 1)
  const [loanRecibe, setLoanRecibe] = useState('Ing. Andrés Beltrán')
  const [loanFicha, setLoanFicha] = useState('2554812')
  const [loanUbicacion, setLoanUbicacion] = useState<Ubicacion>('Taller de Redes')
  const [loanDevolucion, setLoanDevolucion] = useState('15/12/2026')

  // Modal Devolución / Novedad
  const [returnModalOpen, setReturnModalOpen] = useState(false)
  const activeLoans = prestamos.filter((p) => p.estado !== 'Cerrado')
  const [returnPrestamoId, setReturnPrestamoId] = useState<number>(activeLoans[0]?.id ?? 1)
  const [returnEstadoFisico, setReturnEstadoFisico] = useState('Bueno')
  const [returnObs, setReturnObs] = useState('')

  const handleNavChange = (id: string) => {
    if (id === 'nuevo_prestamo') {
      setLoanModalOpen(true)
      return
    }
    if (id === 'devolucion') {
      if (activeLoans[0]) setReturnPrestamoId(activeLoans[0].id)
      setReturnModalOpen(true)
      return
    }
    setActiveNav(id)
  }

  const handleSubmitLoan = () => {
    if (!loanRecibe.trim() || !loanFicha.trim()) return
    registrarPrestamo({
      elemento_id: loanElementoId,
      recibe: loanRecibe.trim(),
      ficha: loanFicha.trim(),
      ubicacion: loanUbicacion,
      fecha_entrega: '11/12/2026',
      fecha_prevista_devolucion: loanDevolucion,
    })
    setLoanModalOpen(false)
  }

  const handleSubmitReturn = () => {
    registrarDevolucion(returnPrestamoId, {
      fecha_devolucion_real: '11/12/2026',
      estado_fisico_devolucion: returnEstadoFisico,
      observaciones: returnObs.trim(),
    })
    setReturnObs('')
    setReturnEstadoFisico('Bueno')
    setReturnModalOpen(false)
  }

  const filteredPrestamos = prestamos.filter((p) => {
    const q = search.trim().toLowerCase()
    if (!q) return true
    return (
      p.codigoPrestamo.toLowerCase().includes(q) ||
      p.recursoNombre.toLowerCase().includes(q) ||
      p.recibe.toLowerCase().includes(q) ||
      p.ficha.toLowerCase().includes(q)
    )
  })

  const visiblePrestamos = showAllLoans ? filteredPrestamos : filteredPrestamos.slice(0, 4)
  const stockRows =
    selectedCat === 'Todas'
      ? STOCK_SUMMARY
      : STOCK_SUMMARY.filter((s) => s.categoria === selectedCat)

  const pendientesHoy = 34 + Math.max(0, activeLoans.length - 6)
  const vencidosCount = prestamos.filter((p) => p.estadoVisual === 'Vencido').length

  const estadoBadge = (visual: string) => {
    if (visual === 'Vencido') return 'badge badge-red'
    if (visual === 'Pendiente' || visual === 'Por devolver') return 'badge badge-amber'
    if (visual === 'En entrega' || visual === 'En uso') return 'badge badge-blue'
    return 'badge badge-green'
  }

  return (
    <AppShell
      brandSubtitle="Gestión Inteligente de Inventarios, Préstamos y Trazabilidad - SENA"
      navItems={ENCARGADO_NAV}
      activeNav={activeNav}
      onSelectNav={handleNavChange}
      pageTitle="Encargado del Centro de Acopio Dashboard"
      pageSubtitle="Operator/Custody View"
      searchPlaceholder="Quick buscar"
      searchValue={search}
      onSearchChange={setSearch}
      showTopbarBell={false}
      showOnlineDot={false}
      pageHeaderRight={
        <button
          type="button"
          className="notif-pill-btn"
          onClick={() => setActiveNav('vencimientos')}
        >
          <Bell size={15} color="#374151" />
          <span>{7 + vencidosCount} Préstamos pendientes de devolución</span>
        </button>
      }
    >
      {activeNav === 'acopio' && (
        <>
          {/* Botones principales de acción del mockup */}
          <div className="action-banner-grid">
            <button
              type="button"
              className="banner-btn banner-btn-teal"
              onClick={() => setLoanModalOpen(true)}
            >
              <Plus size={20} />
              <div style={{ textAlign: 'left' }}>
                <span>Registrar Nuevo Préstamo</span>
                <span className="banner-btn-sub">Form preview / quick modal trigger</span>
              </div>
            </button>

            <button
              type="button"
              className="banner-btn banner-btn-green"
              onClick={() => {
                if (activeLoans[0]) setReturnPrestamoId(activeLoans[0].id)
                setReturnModalOpen(true)
              }}
            >
              <RotateCcw size={20} />
              <span>Registrar Devolución / Novedad</span>
            </button>
          </div>

          {/* 3 KPI Cards */}
          <div className="kpi-grid-3">
            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#eff6ff', color: '#2563eb' }}
                >
                  <CalendarClock size={18} />
                </span>
                <span>Préstamos Pendientes hoy</span>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value">{pendientesHoy}</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#eef8e8', color: '#39a900' }}
                >
                  <RotateCcw size={18} />
                </span>
                <span>Devoluciones Esperadas</span>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value">12</span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#fef2f2', color: '#dc2626' }}
                >
                  <AlertCircle size={18} />
                </span>
                <span>Equipos Críticos</span>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value">8</span>
                <span className="kpi-sub">Kits de Redes en préstamo</span>
              </div>
            </div>
          </div>

          {/* Grid central: Préstamos Activos + Control Rápido de Existencias */}
          <div className="dashboard-split">
            <section className="card">
              <div className="card-header">
                <h3 className="card-title">Préstamos Activos y Pendientes</h3>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowAllLoans((prev) => !prev)}
                >
                  {showAllLoans ? 'Ver resumen' : '+ Mostrar'}
                </button>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>ID Préstamo</th>
                      <th>Recurso / Kit</th>
                      <th>Solicitante (Instructor/Ficha)</th>
                      <th>Entrega</th>
                      <th>Devolución Prevista</th>
                      <th>Autorizador</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visiblePrestamos.map((p) => (
                      <tr
                        key={p.id}
                        style={{ cursor: 'pointer' }}
                        onClick={() => {
                          setReturnPrestamoId(p.id)
                          setReturnModalOpen(true)
                        }}
                      >
                        <td style={{ fontWeight: 600 }}>{p.codigoPrestamo}</td>
                        <td>{p.recursoNombre}</td>
                        <td>
                          <div>{p.recibe}</div>
                          <div style={{ fontSize: 11, color: 'var(--text-muted)' }}>
                            ({p.rolSolicitante})
                          </div>
                        </td>
                        <td>{p.fecha_entrega}</td>
                        <td>{p.fecha_prevista_devolucion}</td>
                        <td>{p.autoriza}</td>
                        <td>
                          <span className={estadoBadge(p.estadoVisual)}>{p.estadoVisual}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="card">
              <div className="card-header">
                <h3 className="card-title">Control Rápido de Existencias - Centro de Acopio</h3>
              </div>

              <div className="tabs-row">
                {(
                  [
                    'Herramientas',
                    'Equipos',
                    'Material de Consumo',
                    'Kits de Redes',
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    className={`tab-pill ${selectedCat === cat ? 'active' : ''}`}
                    onClick={() =>
                      setSelectedCat((prev) => (prev === cat ? 'Todas' : cat))
                    }
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Producto</th>
                      <th>Cantidad</th>
                      <th>Stock Limit</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stockRows.map((row) => (
                      <tr key={row.categoria}>
                        <td style={{ fontWeight: 500 }}>{row.categoria}</td>
                        <td style={{ fontWeight: 700 }}>{row.cantidad}</td>
                        <td>
                          <div className="stock-bar-track">
                            <div
                              className="stock-bar-fill"
                              style={{
                                width: `${row.porcentaje}%`,
                                backgroundColor: row.color,
                              }}
                            />
                          </div>
                        </td>
                        <td>
                          <span className={row.badgeClass}>{row.status}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Banner inferior: Novedades y Daños Recientes */}
          {novedades.length > 0 ? (
            <div className="alert-strip">
              <div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    fontWeight: 700,
                    fontSize: 13.5,
                  }}
                >
                  <Info size={16} color="#dc2626" />
                  <span>Novedades y Daños Recientes</span>
                </div>
                <div className="alert-chips">
                  {novedades.map((nov, idx) => (
                    <span key={idx} className="alert-chip">
                      {nov}
                    </span>
                  ))}
                </div>
              </div>

              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={descartarNovedades}
                aria-label="Cerrar alertas"
              >
                <X size={16} />
              </button>
            </div>
          ) : null}
        </>
      )}

      {activeNav === 'existencias' && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Inventario &amp; Existencias del Centro de Acopio</h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Código</th>
                  <th>Nombre</th>
                  <th>Categoría</th>
                  <th>Ubicación</th>
                  <th>Cantidad</th>
                  <th>Stock Mínimo</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {elementos.map((el) => (
                  <tr key={el.id}>
                    <td style={{ fontWeight: 600 }}>{el.codigo}</td>
                    <td>{el.nombre}</td>
                    <td>{el.categoria}</td>
                    <td>{el.ubicacion}</td>
                    <td style={{ fontWeight: 700 }}>{el.cantidad}</td>
                    <td>{el.stockMinimo}</td>
                    <td>
                      <span
                        className={`badge ${
                          el.cantidad <= el.stockMinimo ? 'badge-amber' : 'badge-green'
                        }`}
                      >
                        {el.cantidad <= el.stockMinimo ? 'Bajo Stock' : el.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeNav === 'consumo' && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Entradas y Salidas de Material de Consumo</h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ficha</th>
                  <th>Instructor</th>
                  <th>Ambiente</th>
                  <th>Descripción de Material</th>
                  <th>Cantidad</th>
                  <th>Estado</th>
                  <th style={{ textAlign: 'right' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {solicitudesConsumo.map((sol) => (
                  <tr key={sol.id}>
                    <td style={{ fontWeight: 600 }}>Ficha {sol.ficha}</td>
                    <td>{sol.instructor}</td>
                    <td>{sol.ambiente}</td>
                    <td>{sol.descripcion}</td>
                    <td>{sol.cantidadTotal} und</td>
                    <td>
                      <span
                        className={`badge ${
                          sol.estado.startsWith('Entregado') ? 'badge-green' : 'badge-amber'
                        }`}
                      >
                        {sol.estado}
                      </span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {sol.estado === 'Pendiente de Entrega' ? (
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => despacharSolicitudConsumo(sol.id)}
                        >
                          <CheckCircle2 size={14} />
                          Autorizar Entrega
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Completado</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {(activeNav === 'historial' || activeNav === 'vencimientos') && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">
              {activeNav === 'vencimientos'
                ? 'Alertas de Vencimiento y Seguimiento'
                : 'Historial Completo de Préstamos'}
            </h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID Préstamo</th>
                  <th>Recurso / Kit</th>
                  <th>Solicitante</th>
                  <th>Entrega</th>
                  <th>Devolución Prevista</th>
                  <th>Estado</th>
                  <th style={{ textAlign: 'right' }}>Acción</th>
                </tr>
              </thead>
              <tbody>
                {(activeNav === 'vencimientos'
                  ? prestamos.filter(
                      (p) => p.estadoVisual === 'Vencido' || p.estadoVisual === 'Por devolver'
                    )
                  : prestamos
                ).map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.codigoPrestamo}</td>
                    <td>{p.recursoNombre}</td>
                    <td>
                      {p.recibe} · Ficha {p.ficha}
                    </td>
                    <td>{p.fecha_entrega}</td>
                    <td>{p.fecha_prevista_devolucion}</td>
                    <td>
                      <span className={estadoBadge(p.estadoVisual)}>{p.estadoVisual}</span>
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      {p.estado !== 'Cerrado' ? (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => {
                            setReturnPrestamoId(p.id)
                            setReturnModalOpen(true)
                          }}
                        >
                          Registrar Devolución
                        </button>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>Cerrado</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modal Registrar Nuevo Préstamo */}
      <Modal
        open={loanModalOpen}
        title="Registrar Nuevo Préstamo"
        onClose={() => setLoanModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setLoanModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSubmitLoan}>
              Confirmar Préstamo
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Recurso / Kit</label>
          <select
            className="form-control"
            value={loanElementoId}
            onChange={(e) => setLoanElementoId(Number(e.target.value))}
          >
            {elementos.map((el) => (
              <option key={el.id} value={el.id}>
                {el.codigo} — {el.nombre} ({el.cantidad} disp.)
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Instructor / Solicitante</label>
          <input
            type="text"
            className="form-control"
            value={loanRecibe}
            onChange={(e) => setLoanRecibe(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Número de Ficha</label>
          <input
            type="text"
            className="form-control"
            value={loanFicha}
            onChange={(e) => setLoanFicha(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Ubicación de uso</label>
          <select
            className="form-control"
            value={loanUbicacion}
            onChange={(e) => setLoanUbicacion(e.target.value as Ubicacion)}
          >
            <option value="Taller de Redes">Taller de Redes</option>
            <option value="Ambiente 608">Ambiente 608</option>
            <option value="Ambiente 609">Ambiente 609</option>
            <option value="Centro de Acopio">Centro de Acopio</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Fecha prevista de devolución</label>
          <input
            type="text"
            className="form-control"
            value={loanDevolucion}
            onChange={(e) => setLoanDevolucion(e.target.value)}
          />
        </div>
      </Modal>

      {/* Modal Registrar Devolución / Novedad */}
      <Modal
        open={returnModalOpen}
        title="Registrar Devolución / Novedad"
        onClose={() => setReturnModalOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setReturnModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleSubmitReturn}>
              Registrar Devolución
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Préstamo activo</label>
          <select
            className="form-control"
            value={returnPrestamoId}
            onChange={(e) => setReturnPrestamoId(Number(e.target.value))}
          >
            {prestamos.map((p) => (
              <option key={p.id} value={p.id}>
                #{p.codigoPrestamo} · {p.recursoNombre} ({p.recibe})
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Estado físico al devolver</label>
          <select
            className="form-control"
            value={returnEstadoFisico}
            onChange={(e) => setReturnEstadoFisico(e.target.value)}
          >
            <option value="Bueno">Bueno (Sin novedades)</option>
            <option value="Dañado">Dañado (Reportar novedad)</option>
            <option value="Incompleto">Incompleto (Falta accesorio)</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Observaciones / Novedad</label>
          <textarea
            rows={3}
            className="form-control"
            placeholder="Describe cualquier daño, faltante o comentario..."
            value={returnObs}
            onChange={(e) => setReturnObs(e.target.value)}
          />
        </div>
      </Modal>
    </AppShell>
  )
}
