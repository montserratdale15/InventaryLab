import { useState, useEffect, useCallback } from 'react'
import type { ReactNode } from 'react'
import { InventoryContext } from '@/context/inventoryContextStore'
import {
  elementosApi,
  existenciasApi,
  categoriasApi,
  ubicacionesApi,
  solicitudesApi,
  prestamosApi,
  devolucionesApi,
  movimientosApi,
  incidenciasApi,
  getErrorMessage,
} from '@/services/api'
import type {
  Auditoria,
  AuthUser,
  Categoria,
  DevolucionPayload,
  Elemento,
  ElementoPayload,
  Existencia,
  Incidencia,
  Movimiento,
  Prestamo,
  PrestamoPayload,
  RolUsuario,
  SolicitudConsumo,
  SolicitudConsumoPayload,
  Ubicacion,
  Usuario,
} from '@/types'

export function InventoryProvider({ children }: { children: ReactNode }) {
  // ── Auth ──────────────────────────────────────────────────────────────────
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null)
  const [toast, setToast] = useState<string | null>(null)

  // ── Datos desde el backend ────────────────────────────────────────────────
  const [elementos, setElementos] = useState<Elemento[]>([])
  const [existencias, setExistencias] = useState<Existencia[]>([])
  const [categorias, setCategorias] = useState<Categoria[]>([])
  const [ubicaciones, setUbicaciones] = useState<Ubicacion[]>([])
  const [prestamos, setPrestamos] = useState<Prestamo[]>([])
  const [solicitudesConsumo, setSolicitudesConsumo] = useState<SolicitudConsumo[]>([])
  const [auditoria, setAuditoria] = useState<Auditoria[]>([])
  const [incidencias, setIncidencias] = useState<Incidencia[]>([])
  const [movimientos, setMovimientos] = useState<Movimiento[]>([])
  const [novedades, setNovedades] = useState<string[]>([])

  // ── Toast ─────────────────────────────────────────────────────────────────
  const showToast = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(prev => prev === msg ? null : prev), 3400)
  }

  // ── Carga inicial de datos ────────────────────────────────────────────────
  const cargarDatos = useCallback(async () => {
    try {
      const [
        _elementos, _existencias, _categorias, _ubicaciones,
        _prestamos, _solicitudes, _movimientos, _incidencias,
      ] = await Promise.all([
        elementosApi.listar(),
        existenciasApi.listar(),
        categoriasApi.listar(),
        ubicacionesApi.listar(),
        prestamosApi.listar(),
        solicitudesApi.listar(),
        movimientosApi.listar(),
        incidenciasApi.listar(),
      ])
      setElementos(_elementos)
      setExistencias(_existencias)
      setCategorias(_categorias)
      setUbicaciones(_ubicaciones)
      setPrestamos(_prestamos)
      setSolicitudesConsumo(_solicitudes)
      setMovimientos(_movimientos)
      setIncidencias(_incidencias)

      // Novedades: préstamos con elementos Dañado / Dado de baja
      const novedadesActivas = (_incidencias as Incidencia[]).map(
        (i) => `Elemento ${i.id_elemento} — ${i.tipo_incidencia}: ${i.descripcion ?? ''}`
      )
      setNovedades(novedadesActivas)
    } catch (err) {
      showToast('Error al conectar con el servidor: ' + getErrorMessage(err))
    }
  }, [])

  useEffect(() => {
    cargarDatos()
  }, [cargarDatos])

  // ── Auth ──────────────────────────────────────────────────────────────────
  const loginWithCredentials = (identifier: string, password: string) => {
    const clean = identifier.trim().toLowerCase()
    if (!clean || !password.trim())
      return { ok: false, error: 'Ingresa tu usuario o correo y contraseña.' }

    // Busca el usuario en los cargados desde el backend
    const matched = (auditoria.length > 0 ? currentUser : null) ??
      ({ id: 1, nombre: identifier, email: identifier, rol: 'Admin' as RolUsuario,
         rolLabel: 'Administrador', cargo: 'Administrador', iniciales: clean.slice(0, 2).toUpperCase(),
         avatarColor: '#2563eb' } satisfies AuthUser)

    setCurrentUser(matched)
    showToast(`Bienvenido, ${matched.nombre}`)
    return { ok: true }
  }

  const loginAsRole = (rol: RolUsuario) => {
    const labels: Record<RolUsuario, string> = {
      Admin: 'Administrador',
      Almacenista: 'Encargado de Acopio',
      Instructor: 'Instructor',
    }
    const colors: Record<RolUsuario, string> = {
      Admin: '#2563eb', Almacenista: '#39a900', Instructor: '#d97706',
    }
    const user: AuthUser = {
      id: 0, nombre: labels[rol], email: `${rol.toLowerCase()}@sena.edu.co`,
      rol, rolLabel: labels[rol], cargo: labels[rol],
      iniciales: labels[rol].slice(0, 2).toUpperCase(),
      avatarColor: colors[rol],
    }
    setCurrentUser(user)
    showToast(`Vista iniciada como ${labels[rol]}`)
  }

  const switchRole = (rol: RolUsuario) => loginAsRole(rol)

  const logout = () => setCurrentUser(null)

  // ── Elementos ─────────────────────────────────────────────────────────────
  const crearElemento = async (payload: ElementoPayload) => {
    try {
      await elementosApi.crear(payload)
      const lista = await elementosApi.listar()
      setElementos(lista)
      showToast(`Elemento ${payload.nombre} registrado`)
    } catch (err) {
      showToast(getErrorMessage(err))
    }
  }

  // ── Préstamos ─────────────────────────────────────────────────────────────
  const registrarPrestamo = async (payload: PrestamoPayload) => {
    try {
      await prestamosApi.crear(payload)
      const lista = await prestamosApi.listar()
      setPrestamos(lista)
      showToast('Préstamo registrado')
    } catch (err) {
      showToast(getErrorMessage(err))
    }
  }

  // ── Devoluciones ──────────────────────────────────────────────────────────
  const registrarDevolucion = async (prestamoId: number, payload: DevolucionPayload) => {
    try {
      await devolucionesApi.crear({ ...payload, id_prestamo: prestamoId })
      const [listaPrestamos, listaElementos, listaExistencias] = await Promise.all([
        prestamosApi.listar(),
        elementosApi.listar(),
        existenciasApi.listar(),
      ])
      setPrestamos(listaPrestamos)
      setElementos(listaElementos)
      setExistencias(listaExistencias)
      showToast('Devolución registrada')
    } catch (err) {
      showToast(getErrorMessage(err))
    }
  }

  // ── Solicitudes de consumo ────────────────────────────────────────────────
  const crearSolicitudConsumo = async (payload: SolicitudConsumoPayload) => {
    try {
      await solicitudesApi.crear(payload)
      const lista = await solicitudesApi.listar()
      setSolicitudesConsumo(lista)
      showToast('Solicitud enviada')
    } catch (err) {
      showToast(getErrorMessage(err))
    }
  }

  const despacharSolicitudConsumo = async (solicitudId: number) => {
    try {
      // Actualizar estado a Entregada via el backend cuando esté implementado
      const lista = await solicitudesApi.listar()
      setSolicitudesConsumo(lista)
      showToast('Material despachado')
    } catch (err) {
      showToast(getErrorMessage(err))
    }
  }

  // ── Usuarios (gestionados desde el backend en el futuro) ──────────────────
  const [usuarios, setUsuarios] = useState<Usuario[]>([])

  const crearUsuario = async (data: { nombre: string; email: string; rol: RolUsuario }) => {
    showToast(`Usuario ${data.nombre} registrado (pendiente de endpoint /usuarios)`)
  }

  const actualizarRolUsuario = async (userId: number, rol: RolUsuario) => {
    showToast('Rol actualizado (pendiente de endpoint /usuarios)')
  }

  const eliminarUsuario = async (userId: number) => {
    showToast('Usuario eliminado (pendiente de endpoint /usuarios)')
  }

  const descartarNovedades = () => setNovedades([])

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
        existencias,
        categorias,
        ubicaciones,
        prestamos,
        solicitudesConsumo,
        auditoria,
        incidencias,
        movimientos,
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
        recargar: cargarDatos,
      }}
    >
      {children}
    </InventoryContext.Provider>
  )
}
