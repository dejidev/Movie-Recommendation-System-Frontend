import { api } from '../lib/api'
import type { AuthResponse, MessageResponse, User } from '../types/api'

export type LoginBody = { email: string; password: string }
export type RegisterBody = { name?: string; email: string; password: string }

export const authApi = {
  me: () => api.get<{ user: User }>('/auth/me').then((r) => r.data),
  login: (body: LoginBody) => api.post<AuthResponse>('/auth/login', body).then((r) => r.data),
  register: (body: RegisterBody) => api.post<AuthResponse>('/auth/register', body).then((r) => r.data),
  /** `created` is true when Google sign-in made a new account (201). */
  google: (credential: string) =>
    api.post<AuthResponse>('/auth/google', { credential }).then((r) => ({ ...r.data, created: r.status === 201 })),
  logout: () => api.post<MessageResponse>('/auth/logout').then((r) => r.data),
  verifyEmail: (token: string) =>
    api.get<{ message: string; user: User }>(`/auth/verify-email/${encodeURIComponent(token)}`).then((r) => r.data),
  resendVerification: () => api.post<MessageResponse>('/auth/resend-verification').then((r) => r.data),
  forgotPassword: (email: string) => api.post<MessageResponse>('/auth/forgot-password', { email }).then((r) => r.data),
  resetPassword: (token: string, password: string) =>
    api.post<AuthResponse>(`/auth/reset-password/${encodeURIComponent(token)}`, { password }).then((r) => r.data),
  changePassword: (currentPassword: string, newPassword: string) =>
    api
      .patch<{ message: string; token: string }>('/auth/change-password', { currentPassword, newPassword })
      .then((r) => r.data),
}
