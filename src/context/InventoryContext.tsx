import { useState } from 'react'
import type { ReactNode } from 'react'
import { InventoryContext } from '@/context/inventoryContextStore'
import {
  DEMO_AUTH_USERS,
  INITIAL_AUDITORIA,
  INITIAL_ELEMENTOS,
  INITIAL_NOVEDADES,
  INITIAL_PRESTAMOS,
  INITIAL_SOLICITUDES_CONSUMO,
  INITIAL_USERS,
} from '@/data/mockData'
import type {
  Auditoria,
  AuthUser,
  DevolucionPayload,
  Elemento,
  ElementoPayload,
  Prestamo,
  PrestamoPayload,
  RolUsuario,
  SolicitudConsumo,
  SolicitudConsumoPayload,
  Usuario,
} from '@/types'

const ROLE_META: Record<RolUsuario, { label: Usuario['rolLabel']; color: string }> = {
  Admin: { label: 'Administrador', color: '#2563eb' },
  Almacenista: { label: 'Encargado de Acopio', color: '#39a900' },
  Instructor: { label: 'Instructor', color: '#d97706' },
}

function formatNow() {
  const now = new Date()
  const fecha = now.toLocaleDateString('es-CO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
  const hora = now.toLocaleTimeString('es-CO', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })
  return { fecha, hora }
}

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [usuarios, setUsuarios] = useState<Usuario[]>(INITIAL_USERS)
  const [elementos, setElementos] = useState<Elemento[]>(INITIAL_ELEMENTOS)
  const [prestamos, setPrestamos] = useState<Prestamo[]>(INITIAL_PRESTAMOS)
  const [solicitudesConsumo, setSolicitudesConsumo] = useState<SolicitudConsumo[]>(
    INITIAL_SOLICITUDES_CONSUMO
  )
  const [auditoria, setAuditoria] = useState<Auditoria[]>(INITIAL_AUDITORIA)
  const [novedades, setNovedades] = useState<string[]>(INITIAL_NOVEDADES)
  const [toast, setToast] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev))
    }, 3400)
  }

  const pushAudit = (entry: Omit<Auditoria, 'id' | 'fecha' | 'hora'>) => {
    const { fecha, hora } = formatNow()
    setAuditoria((prev) => [
      {
        id: prev.length > 0 ? Math.max(...prev.map((a) => a.id)) + 1 : 1,
        fecha,
        hora,
        ...entry,
      },
      ...prev,
    ])
  }

  const loginWithCredentials = (identifier: string, password: string) => {
    const clean = identifier.trim().toLowerCase()
    if (!clean || !password.trim()) {
      return { ok: false, error: 'Ingresa tu usuario o correo y contraseña.' }
    }

    const matched =
      DEMO_AUTH_USERS.find(
        (u) =>
          u.email.toLowerCase() === clean ||
          u.nombre.toLowerCase().includes(clean) ||
          u.rol.toLowerCase() === clean
      ) ?? DEMO_AUTH_USERS[0]

    setCurrentUser(matched)
    pushAudit({
      usuario: matched.nombre,
      accion: 'Inicio de sesión',
      recurso: 'Sistema InventoryLab',
      ubicacion: 'Centro de Acopio',
      estado: 'Aprobado',
      detalle: `Acceso como ${matched.rolLabel}`,
    })
    showToast(`Bienvenido, ${matched.nombre}`)
    return { ok: true }
  }

  const loginAsRole = (rol: RolUsuario) => {
    const user = DEMO_AUTH_USERS.find((u) => u.rol === rol) ?? DEMO_AUTH_USERS[0]
    setCurrentUser(user)
    showToast(`Sesión iniciada como ${user.nombre}`)
  }

  const switchRole = (rol: RolUsuario) => {
    const user = DEMO_AUTH_USERS.find((u) => u.rol === rol) ?? DEMO_AUTH_USERS[0]
    setCurrentUser(user)
    showToast(`Vista cambiada a ${user.rolLabel}`)
  }

  const logout = () => {
    setCurrentUser(null)
  }

  const registrarPrestamo = (payload: PrestamoPayload) => {
    const el = elementos.find((item) => item.id === payload.elemento_id)
    const recursoNombre = el ? el.nombre : 'Recurso de laboratorio'
    const nextCode = String(2554820 + prestamos.length)
    const autoriza = currentUser?.rol === 'Almacenista' ? currentUser.nombre : 'Sofía Torres'

    const nuevo: Prestamo = {
      id: prestamos.length > 0 ? Math.max(...prestamos.map((p) => p.id)) + 1 : 1,
      codigoPrestamo: nextCode,
      elemento_id: payload.elemento_id,
      recursoNombre,
      ficha: payload.ficha,
      entrega: autoriza,
      recibe: payload.recibe,
      rolSolicitante: `Instructor / Ficha ${payload.ficha}`,
      autoriza,
      ubicacion: payload.ubicacion,
      fecha_entrega: payload.fecha_entrega,
      fecha_prevista_devolucion: payload.fecha_prevista_devolucion,
      estado: 'Activo',
      estadoVisual: currentUser?.rol === 'Instructor' ? 'Pendiente' : 'En uso',
    }

    setPrestamos((prev) => [nuevo, ...prev])
    pushAudit({
      usuario: payload.recibe,
      accion: 'Préstamo',
      recurso: recursoNombre,
      ubicacion: payload.ubicacion,
      estado: 'Aprobado',
      detalle: `Ficha ${payload.ficha} · Autoriza ${autoriza}`,
    })
    showToast(`Préstamo #${nextCode} registrado correctamente`)
  }

  const registrarDevolucion = (prestamoId: number, payload: DevolucionPayload) => {
    const target = prestamos.find((p) => p.id === prestamoId)
    if (!target) return

    const tieneNovedad = payload.estado_fisico_devolucion !== 'Bueno'
    setPrestamos((prev) =>
      prev.map((p) =>
        p.id === prestamoId
          ? {
              ...p,
              fecha_devolucion_real: payload.fecha_devolucion_real,
              estado_fisico_devolucion: payload.estado_fisico_devolucion,
              observaciones: payload.observaciones,
              estado: tieneNovedad ? 'Novedad' : 'Cerrado',
              estadoVisual: tieneNovedad ? 'Vencido' : 'Devuelto',
            }
          : p
      )
    )

    if (tieneNovedad) {
      const msg = `Ficha ${target.ficha} - ${target.recursoNombre}: ${
        payload.observaciones || payload.estado_fisico_devolucion
      }`
      setNovedades((prev) => [msg, ...prev])
    }

    pushAudit({
      usuario: currentUser?.nombre ?? 'Sofía Torres',
      accion: tieneNovedad ? 'Devolución con Novedad' : 'Devolución',
      recurso: target.recursoNombre,
      ubicacion: target.ubicacion,
      estado: tieneNovedad ? 'Alerta' : 'Aprobado',
      detalle: payload.observaciones || `Estado físico: ${payload.estado_fisico_devolucion}`,
    })
    showToast(
      tieneNovedad
        ? `Novedad registrada para ${target.recursoNombre}`
        : `Devolución completada para ${target.recursoNombre}`
    )
  }

  const crearSolicitudConsumo = (payload: SolicitudConsumoPayload) => {
    const { fecha } = formatNow()
    const nueva: SolicitudConsumo = {
      id: solicitudesConsumo.length > 0 ? Math.max(...solicitudesConsumo.map((s) => s.id)) + 1 : 1,
      ficha: payload.ficha,
      ambiente: payload.ambiente,
      instructor: currentUser?.nombre ?? 'Ing. Andrés Beltrán',
      descripcion: payload.descripcion,
      cantidadTotal: payload.cantidadTotal,
      fecha,
      estado: 'Pendiente de Entrega',
    }
    setSolicitudesConsumo((prev) => [nueva, ...prev])
    pushAudit({
      usuario: nueva.instructor,
      accion: 'Solicitud Consumo',
      recurso: payload.descripcion,
      ubicacion: payload.ambiente,
      estado: 'Pendiente',
      detalle: `Ficha ${payload.ficha} (${payload.cantidadTotal} und)`,
    })
    showToast(`Solicitud de consumo para Ficha ${payload.ficha} enviada`)
  }

  const despacharSolicitudConsumo = (solicitudId: number) => {
    const sol = solicitudesConsumo.find((s) => s.id === solicitudId)
    if (!sol) return
    setSolicitudesConsumo((prev) =>
      prev.map((s) =>
        s.id === solicitudId ? { ...s, estado: 'Entregado (Autorizado por Acopio)' } : s
      )
    )
    pushAudit({
      usuario: currentUser?.nombre ?? 'Sofía Torres',
      accion: 'Entrega Consumo',
      recurso: sol.descripcion,
      ubicacion: sol.ambiente,
      estado: 'Aprobado',
      detalle: `Despacho autorizado para Ficha ${sol.ficha}`,
    })
    showToast(`Material entregado para Ficha ${sol.ficha}`)
  }

  const crearElemento = (payload: ElementoPayload) => {
    const nuevo: Elemento = {
      id: elementos.length > 0 ? Math.max(...elementos.map((e) => e.id)) + 1 : 1,
      ...payload,
    }
    setElementos((prev) => [nuevo, ...prev])
    pushAudit({
      usuario: currentUser?.nombre ?? 'Carlos Mendoza',
      accion: 'Nuevo Recurso',
      recurso: payload.nombre,
      ubicacion: payload.ubicacion,
      estado: 'Aprobado',
      detalle: `Código ${payload.codigo} · Cantidad ${payload.cantidad}`,
    })
    showToast(`Elemento ${payload.nombre} agregado al inventario`)
  }

  const crearUsuario = (data: { nombre: string; email: string; rol: RolUsuario }) => {
    const meta = ROLE_META[data.rol]
    const parts = data.nombre.trim().split(/\s+/)
    const iniciales = parts
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('')
    const nuevo: Usuario = {
      id: usuarios.length > 0 ? Math.max(...usuarios.map((u) => u.id)) + 1 : 1,
      nombre: data.nombre,
      email: data.email,
      rol: data.rol,
      rolLabel: meta.label,
      cargo: `${meta.label} - SENA`,
      estado: 'Activo',
      avatarColor: meta.color,
      iniciales: iniciales || 'US',
    }
    setUsuarios((prev) => [...prev, nuevo])
    pushAudit({
      usuario: currentUser?.nombre ?? 'Carlos Mendoza',
      accion: 'Crear Usuario',
      recurso: nuevo.nombre,
      ubicacion: 'Centro de Acopio',
      estado: 'Aprobado',
      detalle: `Rol asignado: ${nuevo.rolLabel}`,
    })
    showToast(`Usuario ${nuevo.nombre} creado`)
  }

  const actualizarRolUsuario = (userId: number, rol: RolUsuario) => {
    const meta = ROLE_META[rol]
    setUsuarios((prev) =>
      prev.map((u) =>
        u.id === userId
          ? { ...u, rol, rolLabel: meta.label, avatarColor: meta.color }
          : u
      )
    )
    showToast(`Rol actualizado a ${meta.label}`)
  }

  const eliminarUsuario = (userId: number) => {
    const target = usuarios.find((u) => u.id === userId)
    setUsuarios((prev) => prev.filter((u) => u.id !== userId))
    if (target) {
      showToast(`Usuario ${target.nombre} eliminado`)
    }
  }

  const descartarNovedades = () => {
    setNovedades([])
  }

  return (
    <InventoryContext.Provider
      value={{
        currentUser,
        loginWithCredentials,
        loginAsRole,
        logout,
        switchRole,
        usuarios,
        elementos,
        prestamos,
        solicitudesConsumo,
        auditoria,
        novedades,
        toast,
        showToast,
        registrarPrestamo,
        registrarDevolucion,
        crearSolicitudConsumo,
        despacharSolicitudConsumo,
        crearElemento,
        crearUsuario,
        actualizarRolUsuario,
        eliminarUsuario,
        descartarNovedades,
      }}
    >
      {children}
    </InventoryContext.Provider>
  )
}
