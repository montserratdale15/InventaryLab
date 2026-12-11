import { createContext } from 'react'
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

export interface InventoryContextValue {
  currentUser: AuthUser | null
  loginWithCredentials: (identifier: string, password: string) => { ok: boolean; error?: string }
  loginAsRole: (rol: RolUsuario) => void
  logout: () => void
  switchRole: (rol: RolUsuario) => void

  usuarios: Usuario[]
  elementos: Elemento[]
  prestamos: Prestamo[]
  solicitudesConsumo: SolicitudConsumo[]
  auditoria: Auditoria[]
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
}

export const InventoryContext = createContext<InventoryContextValue | null>(null)
