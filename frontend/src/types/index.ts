// ─── Enums ────────────────────────────────────────────────────────────────────

export type EstadoElemento = 'Disponible' | 'Prestado' | 'Dañado' | 'Dado de baja'
export type EstadoPrestamo = 'Activo' | 'Cerrado' | 'Novedad' | 'Pendiente'
export type RolUsuario = 'Admin' | 'Almacenista' | 'Instructor'

// ─── Entidades del backend ────────────────────────────────────────────────────

export interface Categoria {
  id_categoria: number
  nombre: string
  descripcion?: string | null
}

export interface Ubicacion {
  id_ubicacion: number
  nombre: string
  descripcion?: string | null
  estado: string
}

export interface Elemento {
  id_elemento: number
  id_categoria: number
  codigo: string
  nombre: string
  descripcion?: string | null
  tipo_elemento: string
  estado: EstadoElemento
}

export interface Existencia {
  id_existencia: number
  id_elemento: number
  id_ubicacion: number
  cantidad_disponible: number
}

export interface Prestamo {
  id_prestamo: number
  id_entregador: number
  id_receptor: number
  id_autorizador: number
  fecha_prestamo: string
  fecha_devolucion_prevista: string
  estado: EstadoPrestamo
}

export interface DetallePrestamo {
  id_detalle_prestamo: number
  id_prestamo: number
  id_elemento: number
  cantidad: number
}

export interface SolicitudConsumo {
  id_solicitud: number
  id_usuario: number
  id_ficha: number
  id_autorizador: number
  fecha_solicitud: string
  finalidad: string
  estado: string
}

export interface Devolucion {
  id_devolucion: number
  id_detalle_prestamo: number
  fecha_devolucion: string
  estado_fisico: string
  observaciones?: string | null
}

export interface Movimiento {
  id_movimiento: number
  id_usuario: number
  id_solicitud?: number | null
  id_prestamo?: number | null
  id_devolucion?: number | null
  tipo_movimiento: string
  fecha_movimiento: string
  observaciones?: string | null
}

export interface Incidencia {
  id_incidencia: number
  id_elemento: number
  id_usuario: number
  tipo_incidencia: string
  descripcion?: string | null
  fecha_registro: string
  estado: string
}

export interface Auditoria {
  id: number
  usuario: string
  fecha: string
  hora: string
  accion: string
  recurso: string
  ubicacion: string
  estado: 'Aprobado' | 'Pendiente' | 'Alerta'
  detalle: string
}

export interface Usuario {
  id: number
  nombre: string
  rol: RolUsuario
  rolLabel: 'Administrador' | 'Encargado de Acopio' | 'Instructor'
  cargo: string
  email: string
  estado: 'Activo' | 'Inactivo'
  avatarColor: string
  iniciales: string
}

// ─── Auth ─────────────────────────────────────────────────────────────────────

export interface AuthUser {
  id: number
  nombre: string
  email: string
  rol: RolUsuario
  rolLabel: string
  cargo: string
  iniciales: string
  avatarColor: string
}

export interface LoginPayload {
  email: string
  password: string
}

export interface AuthResponse {
  token: string
  user: AuthUser
}

// ─── Payloads de formularios ──────────────────────────────────────────────────

export interface ElementoPayload {
  id_categoria: number
  codigo: string
  nombre: string
  descripcion?: string
  tipo_elemento: string
  estado: EstadoElemento
}

export interface PrestamoPayload {
  id_entregador: number
  id_receptor: number
  id_autorizador: number
  fecha_prestamo: string
  fecha_devolucion_prevista: string
  estado?: string
}

export interface DevolucionPayload {
  id_detalle_prestamo: number
  fecha_devolucion: string
  estado_fisico: string
  observaciones?: string
}

export interface SolicitudConsumoPayload {
  id_usuario: number
  id_ficha: number
  id_autorizador: number
  fecha_solicitud: string
  finalidad: string
  estado?: string
}
