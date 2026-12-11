import axios from 'axios'

// Token almacenado en memoria (nunca en localStorage)
let _token: string | null = null

export const setToken = (t: string | null) => { _token = t }
export const getToken = () => _token

// En desarrollo: VITE_API_URL=http://localhost:8000/api/v1
// El proxy de Vite redirige /api/* → http://localhost:8000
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
