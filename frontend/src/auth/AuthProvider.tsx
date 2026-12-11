import { useCallback, useEffect, useMemo, useRef, type ReactNode } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { authApi } from '../api/auth'
import { onUnauthorized, tokenStore } from '../lib/api'
import { getStatus } from '../lib/errors'
import type { User } from '../types/api'
import { AuthContext, ME_KEY, type AuthContextValue } from './context'

async function fetchMe(): Promise<User | null> {
  try {
    return (await authApi.me()).user
  } catch (error) {
    if (getStatus(error) === 401) return null // simply not logged in
    throw error
  }
}

/**
 * Knows who is logged in (GET /auth/me on load) and owns every way of
 * starting or ending a session. Must sit inside the router.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()
  const here = useRef(location.pathname + location.search)
  useEffect(() => {
    here.current = location.pathname + location.search
  }, [location])

  const me = useQuery({
    queryKey: ME_KEY,
    queryFn: fetchMe,
    staleTime: 5 * 60_000,
    // Retry network blips, not HTTP answers.
    retry: (count, error) => getStatus(error) === undefined && count < 2,
  })

  const user = me.data ?? null
  // If the API is unreachable we can't know, so treat the visitor as a guest.
  const status = me.isPending ? 'loading' : user ? 'authenticated' : 'guest'

  const completeSession = useCallback(
    ({ user, token }: { user: User; token?: string }) => {
      tokenStore.set(token)
      queryClient.setQueryData(ME_KEY, user)
      // Movie pages etc. include `me` / `likedByMe` once logged in: refetch them.
      void queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'auth' })
    },
    [queryClient],
  )

  const clearSession = useCallback(() => {
    tokenStore.clear()
    queryClient.setQueryData(ME_KEY, null)
    queryClient.removeQueries({ queryKey: ['me'] })
    void queryClient.invalidateQueries({ predicate: (q) => q.queryKey[0] !== 'auth' })
  }, [queryClient])

  // A request failed with 401: the session expired or was revoked (e.g. password changed elsewhere).
  useEffect(
    () =>
      onUnauthorized(() => {
        const wasLoggedIn = !!queryClient.getQueryData(ME_KEY)
        clearSession()
        if (wasLoggedIn) {
          toast('Your session has ended. Please log in again.')
          navigate(`/login?next=${encodeURIComponent(here.current)}`)
        }
      }),
    [queryClient, clearSession, navigate],
  )

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      status,
      isAdmin: user?.role === 'ADMIN',
      isVerified: !!user?.isEmailVerified,
      async login(body) {
        const res = await authApi.login(body)
        completeSession(res)
        return res.user
      },
      async register(body) {
        const res = await authApi.register(body)
        completeSession(res)
        return res
      },
      async loginWithGoogle(credential) {
        const res = await authApi.google(credential)
        completeSession(res)
        return { user: res.user, created: res.created }
      },
      completeSession,
      async logout() {
        try {
          await authApi.logout()
        } finally {
          clearSession()
        }
      },
      setUser(next) {
        queryClient.setQueryData(ME_KEY, next)
      },
      async refresh() {
        await queryClient.invalidateQueries({ queryKey: ME_KEY })
      },
    }),
    [user, status, completeSession, clearSession, queryClient],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
