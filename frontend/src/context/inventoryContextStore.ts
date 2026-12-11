import { createContext } from 'react'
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

export interface InventoryContextValue {
  currentUser: AuthUser | null
  loginWithCredentials: (identifier: string, password: string) => { ok: boolean; error?: string }
  loginAsRole: (rol: RolUsuario) => void
  logout: () => void
  switchRole: (rol: RolUsuario) => void

  // Datos del backend
  usuarios: Usuario[]
  elementos: Elemento[]
  existencias: Existencia[]
  categorias: Categoria[]
  ubicaciones: Ubicacion[]
  prestamos: Prestamo[]
  solicitudesConsumo: SolicitudConsumo[]
  auditoria: Auditoria[]
  incidencias: Incidencia[]
  movimientos: Movimiento[]
  novedades: string[]

  toast: string | null
  showToast: (msg: string) => void

  registrarPrestamo: (payload: PrestamoPayload) => void
  registrarDevolucion: (prestamoId: number, payload: DevolucionPayload) => void
  crearSolicitudConsumo: (payload: SolicitudConsumoPayload) => void
  despacharSolicitudConsumo: (solicitudId: number) => void
  crearElemento: (payload: ElementoPayload) => void
  crearUsuario: (data: { nombre: string; email: string; rol: RolUsuario }) => void
  actualizarRolUsuario: (userId: number, rol: RolUsuario) => void
  eliminarUsuario: (userId: number) => void
  descartarNovedades: () => void
  recargar: () => void
}

export const InventoryContext = createContext<InventoryContextValue | null>(null)
