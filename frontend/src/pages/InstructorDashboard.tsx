import { useState } from 'react'
import {
  ArrowLeftRight,
  Bell,
  Building2,
  CalendarPlus,
  Clock,
  FileText,
  History,
  PackageCheck,
  Plus,
  Send,
} from 'lucide-react'
import { AppShell } from '@/components/AppShell'
import type { NavItem } from '@/components/AppShell'
import { EquipmentThumbnail } from '@/components/EquipmentThumbnails'
import { Modal } from '@/components/Modal'
import { useInventory } from '@/context/useInventory'
import type { Ubicacion } from '@/types'

const INSTRUCTOR_NAV: NavItem[] = [
  { id: 'solicitudes', label: 'Mis Solicitudes', icon: <FileText size={17} /> },
  {
    id: 'consumo',
    label: 'Solicitar Material de Consumo',
    icon: <Send size={17} />,
  },
  { id: 'reservar', label: 'Reservar Equipos & Kits', icon: <CalendarPlus size={17} /> },
  { id: 'prestamos', label: 'Mis Préstamos Activos', icon: <ArrowLeftRight size={17} /> },
  {
    id: 'ambientes',
    label: 'Ambientes Asignados (608, Taller Redes)',
    icon: <Building2 size={17} />,
  },
  { id: 'fichas', label: 'Historial de Fichas', icon: <History size={17} /> },
]

export function InstructorDashboard() {
  const {
    currentUser,
    elementos,
    prestamos,
    solicitudesConsumo,
    crearSolicitudConsumo,
    registrarPrestamo,
    showToast,
  } = useInventory()

  const [activeNav, setActiveNav] = useState('solicitudes')

  // Modal Solicitud de Material de Consumo
  const [consumoOpen, setConsumoOpen] = useState(false)
  const [consumoFicha, setConsumoFicha] = useState('2554812')
  const [consumoAmbiente, setConsumoAmbiente] = useState<Ubicacion>('Ambiente 608')
  const [consumoDesc, setConsumoDesc] = useState('')
  const [consumoCant, setConsumoCant] = useState(15)

  // Modal Reserva / Préstamo de Equipos
  const [reservaOpen, setReservaOpen] = useState(false)
  const [reservaElementoId, setReservaElementoId] = useState<number>(elementos[4]?.id ?? 5)
  const [reservaFicha, setReservaFicha] = useState('2554812')
  const [reservaUbicacion, setReservaUbicacion] = useState<Ubicacion>('Taller de Redes')
  const [reservaDevolucion, setReservaDevolucion] = useState('Hoy 17:30')

  const misPrestamos = prestamos.filter((p) =>
    p.recibe.toLowerCase().includes('andrés') || p.recibe.toLowerCase().includes('beltrán')
  )
  const totalUnidadesConsumo = solicitudesConsumo.reduce((acc, s) => acc + s.cantidadTotal, 0)

  const handleNavSelect = (id: string) => {
    if (id === 'consumo') {
      setConsumoOpen(true)
      return
    }
    if (id === 'reservar') {
      setReservaOpen(true)
      return
    }
    setActiveNav(id)
  }

  const handleCrearConsumo = () => {
    if (!consumoDesc.trim()) return
    crearSolicitudConsumo({
      ficha: consumoFicha,
      ambiente: consumoAmbiente,
      descripcion: consumoDesc.trim(),
      cantidadTotal: Number(consumoCant) || 1,
    })
    setConsumoDesc('')
    setConsumoCant(15)
    setConsumoOpen(false)
  }

  const handleCrearReserva = () => {
    registrarPrestamo({
      elemento_id: reservaElementoId,
      ficha: reservaFicha,
      recibe: currentUser?.nombre ?? 'Ing. Andrés Beltrán',
      ubicacion: reservaUbicacion,
      fecha_entrega: '11/12/2026',
      fecha_prevista_devolucion: reservaDevolucion,
    })
    setReservaOpen(false)
  }

  const custodyBadgeClass = (visual: string) => {
    if (visual === 'En uso' || visual === 'En entrega') return 'badge badge-blue'
    if (visual === 'Por devolver' || visual === 'Pendiente') return 'badge badge-amber'
    if (visual === 'Vencido') return 'badge badge-red'
    return 'badge badge-green'
  }

  const catalogItems = [
    {
      id: 5,
      titulo: 'Kits de Redes Certificadores',
      subtitulo: '4 disponibles',
      icon: <EquipmentThumbnail variant="certificadores" />,
    },
    {
      id: 4,
      titulo: 'Bobina UTP Cat6',
      subtitulo: '6 disponibles',
      icon: <EquipmentThumbnail variant="bobina" />,
    },
    {
      id: 6,
      titulo: 'Herramientas de Redes',
      subtitulo: '18 disponibles',
      icon: <EquipmentThumbnail variant="herramientas" />,
    },
  ]

  return (
    <AppShell
      brandSubtitle="Portal del Instructor - Solicitudes y Préstamos"
      navItems={INSTRUCTOR_NAV}
      activeNav={activeNav}
      onSelectNav={handleNavSelect}
      pageTitle="Instructor View"
      showTopbarBell={false}
      showOnlineDot={false}
      pageHeaderRight={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              fontSize: 12.5,
              fontWeight: 600,
              color: '#374151',
              background: '#f3f4f6',
              padding: '6px 11px',
              borderRadius: 8,
            }}
          >
            Ficha 2554812 / 2671230
          </span>
          <button
            type="button"
            className="icon-btn"
            title="Notificaciones"
            onClick={() => showToast('Todas las notificaciones están al día')}
          >
            <Bell size={16} />
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => setConsumoOpen(true)}
          >
            <Plus size={15} />
            Quick Solicitud
          </button>
        </div>
      }
    >
      {activeNav === 'solicitudes' && (
        <>
          {/* 2 Botones principales de acción del mockup Instructor */}
          <div className="action-banner-grid">
            <button
              type="button"
              className="banner-btn banner-btn-soft-green"
              onClick={() => setConsumoOpen(true)}
            >
              <Send size={19} />
              <span>Nueva Solicitud de Material (Consumo por Ficha)</span>
            </button>

            <button
              type="button"
              className="banner-btn banner-btn-outline"
              onClick={() => setReservaOpen(true)}
            >
              <CalendarPlus size={19} />
              <span>Reservar / Solicitar Préstamo de Equipos</span>
            </button>
          </div>

          {/* 3 KPI Summary Cards */}
          <div className="kpi-grid-3">
            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#eff6ff', color: '#2563eb' }}
                >
                  <ArrowLeftRight size={18} />
                </span>
                <span>Mis Préstamos Activos:</span>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value" style={{ fontSize: 23 }}>
                  {misPrestamos.length} Equipos
                </span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#eef8e8', color: '#39a900' }}
                >
                  <PackageCheck size={18} />
                </span>
                <span>Materiales Solicitados:</span>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value" style={{ fontSize: 23 }}>
                  {totalUnidadesConsumo} Unidades
                </span>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-top">
                <span
                  className="kpi-icon-box"
                  style={{ background: '#fff7ed', color: '#ea580c' }}
                >
                  <Clock size={18} />
                </span>
                <span>Próxima Devolución:</span>
              </div>
              <div className="kpi-value-row">
                <span className="kpi-value" style={{ fontSize: 21 }}>
                  Hoy 17:00 (Taller Redes)
                </span>
              </div>
            </div>
          </div>

          {/* 2 Columnas: Equipos en Custodia + Solicitudes de Consumo por Ficha */}
          <div className="dashboard-equal" style={{ marginBottom: 18 }}>
            <section className="card">
              <div className="card-header">
                <h3 className="card-title">Mis Préstamos y Equipos en Custodia</h3>
              </div>
              <div>
                {misPrestamos.map((item, idx) => (
                  <div key={item.id} className="custody-item">
                    <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                      <div className="custody-icon-box">
                        {idx === 0 ? (
                          <EquipmentThumbnail variant="fluke" />
                        ) : idx === 1 ? (
                          <EquipmentThumbnail variant="ponchadora" />
                        ) : (
                          <EquipmentThumbnail variant="multimetro" />
                        )}
                      </div>
                      <div>
                        <div style={{ fontWeight: 700, color: '#111827', fontSize: 13.5 }}>
                          {item.recursoNombre}
                        </div>
                        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                          {item.ubicacion}, Vence {item.fecha_prevista_devolucion}
                        </div>
                      </div>
                    </div>
                    <span className={custodyBadgeClass(item.estadoVisual)}>
                      {item.estadoVisual}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <section className="card">
              <div className="card-header">
                <h3 className="card-title">
                  Solicitudes de Consumo por Ficha (Ambientes 608, 609, Redes)
                </h3>
              </div>
              <div className="table-wrap">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Ficha</th>
                      <th>Descripción</th>
                      <th>Estado</th>
                    </tr>
                  </thead>
                  <tbody>
                    {solicitudesConsumo.map((sol) => (
                      <tr key={sol.id}>
                        <td style={{ fontWeight: 600, whiteSpace: 'nowrap' }}>
                          Ficha {sol.ficha}
                        </td>
                        <td>{sol.descripcion}</td>
                        <td>
                          <span
                            style={{
                              fontWeight: 600,
                              fontSize: 12,
                              color: sol.estado.startsWith('Entregado')
                                ? '#217a00'
                                : '#b45309',
                            }}
                          >
                            {sol.estado}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </div>

          {/* Catálogo de Recursos Disponibles */}
          <section className="card">
            <div className="card-header">
              <h3 className="card-title">Catálogo de Recursos Disponibles</h3>
              <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                Haz clic en un recurso para reservarlo
              </span>
            </div>
            <div className="catalog-grid">
              {catalogItems.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  className="catalog-card"
                  onClick={() => {
                    setReservaElementoId(cat.id)
                    setReservaOpen(true)
                  }}
                >
                  <div className="custody-icon-box" style={{ background: '#ffffff' }}>
                    {cat.icon}
                  </div>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 13.5, color: '#111827' }}>
                      {cat.titulo}
                    </div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {cat.subtitulo}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </section>
        </>
      )}

      {activeNav === 'prestamos' && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Mis Préstamos Activos</h3>
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setReservaOpen(true)}
            >
              <Plus size={14} />
              Nueva Reserva
            </button>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID Préstamo</th>
                  <th>Equipo / Kit</th>
                  <th>Ficha</th>
                  <th>Ambiente</th>
                  <th>Vencimiento</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {misPrestamos.map((p) => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: 600 }}>{p.codigoPrestamo}</td>
                    <td>{p.recursoNombre}</td>
                    <td>Ficha {p.ficha}</td>
                    <td>{p.ubicacion}</td>
                    <td>{p.fecha_prevista_devolucion}</td>
                    <td>
                      <span className={custodyBadgeClass(p.estadoVisual)}>{p.estadoVisual}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {activeNav === 'ambientes' && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Ambientes Asignados (608, Taller Redes)</h3>
          </div>
          <div className="kpi-grid-3" style={{ marginBottom: 0 }}>
            <div className="kpi-card">
              <div className="kpi-top">
                <Building2 size={18} color="#2563eb" />
                <span>Ambiente 608</span>
              </div>
              <div className="kpi-sub">Ficha 2554812 · Cableado Estructurado</div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setConsumoAmbiente('Ambiente 608')
                  setConsumoOpen(true)
                }}
              >
                Solicitar material para 608
              </button>
            </div>
            <div className="kpi-card">
              <div className="kpi-top">
                <Building2 size={18} color="#39a900" />
                <span>Taller de Redes</span>
              </div>
              <div className="kpi-sub">Ficha 2671230 · Certificación y Switching</div>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setReservaUbicacion('Taller de Redes')
                  setReservaOpen(true)
                }}
              >
                Reservar kit en Taller
              </button>
            </div>
            <div className="kpi-card">
              <div className="kpi-top">
                <Bell size={18} color="#d97706" />
                <span>Recordatorio de Custodia</span>
              </div>
              <div className="kpi-sub">Retornar equipos antes de las 17:30 en Acopio</div>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => showToast('Notificación enviada al Centro de Acopio')}
              >
                Avisar entrega próxima
              </button>
            </div>
          </div>
        </section>
      )}

      {activeNav === 'fichas' && (
        <section className="card">
          <div className="card-header">
            <h3 className="card-title">Historial de Fichas (2554812 / 2671230)</h3>
          </div>
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ficha</th>
                  <th>Ambiente</th>
                  <th>Descripción de Solicitud</th>
                  <th>Fecha</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {solicitudesConsumo.map((s) => (
                  <tr key={s.id}>
                    <td style={{ fontWeight: 600 }}>Ficha {s.ficha}</td>
                    <td>{s.ambiente}</td>
                    <td>{s.descripcion}</td>
                    <td>{s.fecha}</td>
                    <td>
                      <span
                        className={`badge ${
                          s.estado.startsWith('Entregado') ? 'badge-green' : 'badge-amber'
                        }`}
                      >
                        {s.estado}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Modal Nueva Solicitud de Material de Consumo */}
      <Modal
        open={consumoOpen}
        title="Nueva Solicitud de Material (Consumo por Ficha)"
        onClose={() => setConsumoOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setConsumoOpen(false)}
            >
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleCrearConsumo}>
              Enviar Solicitud
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Ficha de formación</label>
          <select
            className="form-control"
            value={consumoFicha}
            onChange={(e) => setConsumoFicha(e.target.value)}
          >
            <option value="2554812">Ficha 2554812</option>
            <option value="2671230">Ficha 2671230</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Ambiente</label>
          <select
            className="form-control"
            value={consumoAmbiente}
            onChange={(e) => setConsumoAmbiente(e.target.value as Ubicacion)}
          >
            <option value="Ambiente 608">Ambiente 608</option>
            <option value="Ambiente 609">Ambiente 609</option>
            <option value="Taller de Redes">Taller de Redes</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Materiales solicitados</label>
          <textarea
            rows={3}
            className="form-control"
            placeholder="Ej. Cable UTP Cat6 (20m), Conectores RJ45 (50 und)"
            value={consumoDesc}
            onChange={(e) => setConsumoDesc(e.target.value)}
          />
        </div>
        <div className="form-group">
          <label className="form-label">Cantidad total de unidades</label>
          <input
            type="number"
            min={1}
            className="form-control"
            value={consumoCant}
            onChange={(e) => setConsumoCant(Number(e.target.value))}
          />
        </div>
      </Modal>

      {/* Modal Reservar / Solicitar Préstamo de Equipos */}
      <Modal
        open={reservaOpen}
        title="Reservar / Solicitar Préstamo de Equipos"
        onClose={() => setReservaOpen(false)}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setReservaOpen(false)}
            >
              Cancelar
            </button>
            <button type="button" className="btn btn-primary" onClick={handleCrearReserva}>
              Solicitar Préstamo
            </button>
          </>
        }
      >
        <div className="form-group">
          <label className="form-label">Equipo o Kit</label>
          <select
            className="form-control"
            value={reservaElementoId}
            onChange={(e) => setReservaElementoId(Number(e.target.value))}
          >
            {elementos.map((el) => (
              <option key={el.id} value={el.id}>
                {el.nombre} ({el.cantidad} disp.)
              </option>
            ))}
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Ficha</label>
          <select
            className="form-control"
            value={reservaFicha}
            onChange={(e) => setReservaFicha(e.target.value)}
          >
            <option value="2554812">Ficha 2554812</option>
            <option value="2671230">Ficha 2671230</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Ambiente de práctica</label>
          <select
            className="form-control"
            value={reservaUbicacion}
            onChange={(e) => setReservaUbicacion(e.target.value as Ubicacion)}
          >
            <option value="Taller de Redes">Taller de Redes</option>
            <option value="Ambiente 608">Ambiente 608</option>
            <option value="Ambiente 609">Ambiente 609</option>
          </select>
        </div>
        <div className="form-group">
          <label className="form-label">Hora o fecha prevista de devolución</label>
          <input
            type="text"
            className="form-control"
            value={reservaDevolucion}
            onChange={(e) => setReservaDevolucion(e.target.value)}
          />
        </div>
      </Modal>
    </AppShell>
  )
}
