import { createContext } from 'react'
import type { LoginBody, RegisterBody } from '../api/auth'
import type { AuthResponse, User } from '../types/api'

export type AuthStatus = 'loading' | 'authenticated' | 'guest'

export type AuthContextValue = {
  user: User | null
  status: AuthStatus
  isAdmin: boolean
  isVerified: boolean
  login: (body: LoginBody) => Promise<User>
  register: (body: RegisterBody) => Promise<AuthResponse>
  /** Exchange a Google credential for a session. `created` is true for brand-new accounts. */
  loginWithGoogle: (credential: string) => Promise<{ user: User; created: boolean }>
  /** Adopt a session returned by another endpoint (reset password, verify email). */
  completeSession: (session: { user: User; token?: string }) => void
  logout: () => Promise<void>
  setUser: (user: User) => void
  refresh: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

/** Query key for the signed-in user. Personal data (watchlist etc.) lives under ['me', ...]. */
export const ME_KEY = ['auth', 'me'] as const
