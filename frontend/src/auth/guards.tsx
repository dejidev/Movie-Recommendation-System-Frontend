import type { ReactNode } from 'react'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { FullPageLoader } from '../components/layout/FullPageLoader'
import ForbiddenPage from '../pages/ForbiddenPage'
import { useAuth } from './useAuth'

/** Logged-in only. Guests go to /login and come back afterwards. Renders children or the nested route. */
export function RequireAuth({ children }: { children?: ReactNode }) {
  const { status } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <FullPageLoader />
  if (status === 'guest') {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  }
  return children ?? <Outlet />
}

/** Admins only. The backend enforces this too; this just shows a friendly page. */
export function RequireAdmin({ children }: { children?: ReactNode }) {
  const { status, isAdmin } = useAuth()
  const location = useLocation()
  if (status === 'loading') return <FullPageLoader />
  if (status === 'guest') {
    return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  }
  if (!isAdmin) return <ForbiddenPage />
  return children ?? <Outlet />
}
