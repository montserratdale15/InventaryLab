// ─── Enums ────────────────────────────────────────────────────────────────────

export type Ubicacion =
  | 'Centro de Acopio'
  | 'Ambiente 608'
  | 'Ambiente 609'
  | 'Taller de Redes'

export type EstadoElemento = 'Disponible' | 'Prestado' | 'Dañado' | 'Dado de baja'

export type EstadoPrestamo = 'Activo' | 'Cerrado' | 'Novedad'

export type RolUsuario = 'Admin' | 'Almacenista' | 'Instructor'

// ─── Entidades principales ────────────────────────────────────────────────────

export interface Elemento {
  id: number
  codigo: string
  nombre: string
  categoria: 'Herramientas' | 'Equipos' | 'Material de Consumo' | 'Kits de Redes'
  ubicacion: Ubicacion
  cantidad: number
  stockMinimo: number
  estado: EstadoElemento
}

export interface Ingreso {
  id: number
  elemento_id: number
  elemento?: Elemento
  cantidad: number
  fecha: string
  procedencia: string
  responsable: string
}

export interface Salida {
  id: number
  elemento_id: number
  elemento?: Elemento
  cantidad: number
  fecha: string
  ficha: string
  finalidad: string
  solicitante: string
  autoriza: string
  entrega: string
}

export interface Prestamo {
  id: number
  codigoPrestamo: string
  elemento_id: number
  recursoNombre: string
  elemento?: Elemento
  ficha: string
  entrega: string
  recibe: string
  rolSolicitante: string
  autoriza: string
  ubicacion: Ubicacion
  fecha_entrega: string
  fecha_prevista_devolucion: string
  fecha_devolucion_real?: string | null
  estado_fisico_devolucion?: string | null
  observaciones?: string | null
  estado: EstadoPrestamo
  estadoVisual: 'Pendiente' | 'Vencido' | 'En entrega' | 'En uso' | 'Por devolver' | 'Aprobado' | 'Devuelto'
}

export interface SolicitudConsumo {
  id: number
  ficha: string
  ambiente: Ubicacion
  instructor: string
  descripcion: string
  cantidadTotal: number
  fecha: string
  estado: 'Entregado (Autorizado por Acopio)' | 'Pendiente de Entrega'
}

export interface Traslado {
  id: number
  elemento_id: number
  elemento?: Elemento
  origen: Ubicacion
  destino: Ubicacion
  custodio: string
  fecha: string
}

export interface Auditoria {
  id: number
  usuario: string
  fecha: string
  hora: string
  accion: string
  recurso: string
  ubicacion: Ubicacion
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
  fichas?: string[]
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
  codigo: string
  nombre: string
  categoria: 'Herramientas' | 'Equipos' | 'Material de Consumo' | 'Kits de Redes'
  ubicacion: Ubicacion
  cantidad: number
  stockMinimo: number
  estado: EstadoElemento
}

export interface PrestamoPayload {
  elemento_id: number
  ficha: string
  recibe: string
  ubicacion: Ubicacion
  fecha_entrega: string
  fecha_prevista_devolucion: string
}

export interface DevolucionPayload {
  fecha_devolucion_real: string
  estado_fisico_devolucion: string
  observaciones: string
}

export interface SolicitudConsumoPayload {
  ficha: string
  ambiente: Ubicacion
  descripcion: string
  cantidadTotal: number
}

// ─── Respuestas paginadas ─────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[]
  total: number
  page: number
  limit: number
}
