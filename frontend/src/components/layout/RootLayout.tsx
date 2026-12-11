import { AuthProvider } from '../../auth/AuthProvider'
import { QuickSearchProvider } from '../search/QuickSearchProvider'
import { AnimatedOutlet } from './AnimatedOutlet'
import { VerifyBanner } from './VerifyBanner'

const AUTH_PATHS = ['/login', '/register', '/forgot-password', '/verify-email', '/reset-password']

/** Which "scene" a path belongs to; moving between scenes plays the page transition at this level. */
function sceneOf(path: string) {
  if (path === '/') return 'landing'
  if (AUTH_PATHS.some((p) => path.startsWith(p))) return 'auth'
  return 'app'
}

/** App-wide providers and overlays. The landing page, account pages and the rest of the app transition as three scenes. */
export function RootLayout() {
  return (
    <AuthProvider>
      <QuickSearchProvider>
        {/* First thing a keyboard user reaches: jump past the header. */}
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-sm focus:font-semibold focus:text-accent-ink focus:shadow-glow"
        >
          Skip to content
        </a>
        <AnimatedOutlet routeKey={sceneOf} />
        <VerifyBanner />
      </QuickSearchProvider>
    </AuthProvider>
  )
}
