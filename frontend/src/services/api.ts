import axios from 'axios'

let _token: string | null = null
export const setToken = (t: string | null) => { _token = t }
export const getToken = () => _token

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? '/api/v1',
  headers: { 'Content-Type': 'application/json' },
})

api.interceptors.request.use((config) => {
  if (_token) config.headers.Authorization = `Bearer ${_token}`
  return config
})

api.interceptors.response.use(
  (res) => res,
  (error) => {
    if (error.response?.status === 401) {
      setToken(null)
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    return error.response?.data?.mensaje ?? error.response?.data?.message ?? error.message
  }
  if (error instanceof Error) return error.message
  return 'Error desconocido'
}

// ── Elementos ─────────────────────────────────────────────────────────────────
export const elementosApi = {
  listar: (params?: { nombre?: string; id_categoria?: number; estado?: string }) =>
    api.get('/elementos', { params }).then(r => r.data),
  obtener: (id: number) =>
    api.get(`/elementos/${id}`).then(r => r.data),
  crear: (data: object) =>
    api.post('/elementos', data).then(r => r.data),
  actualizar: (id: number, data: object) =>
    api.put(`/elementos/${id}`, data).then(r => r.data),
}

// ── Existencias ───────────────────────────────────────────────────────────────
export const existenciasApi = {
  listar: (params?: { id_elemento?: number; id_ubicacion?: number }) =>
    api.get('/existencias', { params }).then(r => r.data),
  crear: (data: object) =>
    api.post('/existencias', data).then(r => r.data),
}

// ── Categorías ────────────────────────────────────────────────────────────────
export const categoriasApi = {
  listar: () => api.get('/categorias').then(r => r.data),
}

// ── Ubicaciones ───────────────────────────────────────────────────────────────
export const ubicacionesApi = {
  listar: () => api.get('/ubicaciones').then(r => r.data),
}

// ── Solicitudes ───────────────────────────────────────────────────────────────
export const solicitudesApi = {
  listar: (params?: { id_usuario?: number; id_ficha?: number; estado?: string }) =>
    api.get('/solicitudes', { params }).then(r => r.data),
  crear: (data: object) =>
    api.post('/solicitudes', data).then(r => r.data),
  agregarDetalle: (id: number, data: object) =>
    api.post(`/solicitudes/${id}/detalles`, data).then(r => r.data),
}

// ── Préstamos ─────────────────────────────────────────────────────────────────
export const prestamosApi = {
  listar: (params?: { id_receptor?: number; estado?: string }) =>
    api.get('/prestamos', { params }).then(r => r.data),
  crear: (data: object) =>
    api.post('/prestamos', data).then(r => r.data),
  agregarDetalle: (id: number, data: object) =>
    api.post(`/prestamos/${id}/detalles`, data).then(r => r.data),
}

// ── Devoluciones ──────────────────────────────────────────────────────────────
export const devolucionesApi = {
  listar: (params?: { id_detalle_prestamo?: number }) =>
    api.get('/devoluciones', { params }).then(r => r.data),
  crear: (data: object) =>
    api.post('/devoluciones', data).then(r => r.data),
}

// ── Movimientos / Trazabilidad ────────────────────────────────────────────────
export const movimientosApi = {
  listar: (params?: { id_elemento?: number; id_usuario?: number; tipo_movimiento?: string }) =>
    api.get('/movimientos', { params }).then(r => r.data),
  crear: (data: object) =>
    api.post('/movimientos', data).then(r => r.data),
  agregarDetalle: (id: number, data: object) =>
    api.post(`/movimientos/${id}/detalles`, data).then(r => r.data),
  trazabilidad: (id_elemento: number) =>
    api.get(`/trazabilidad/${id_elemento}`).then(r => r.data),
}

// ── Incidencias ───────────────────────────────────────────────────────────────
export const incidenciasApi = {
  listar: (params?: { id_elemento?: number }) =>
    api.get('/incidencias', { params }).then(r => r.data),
  crear: (data: object) =>
    api.post('/incidencias', data).then(r => r.data),
}
