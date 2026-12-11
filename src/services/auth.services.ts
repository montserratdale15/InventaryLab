import { api } from './api'
import type { AuthResponse, LoginPayload } from '@/types'

export const authService = {
  login: (payload: LoginPayload) =>
    api.post<AuthResponse>('/auth/login', payload).then((r) => r.data),

  logout: () => api.post('/auth/logout').catch(() => {}),
}
