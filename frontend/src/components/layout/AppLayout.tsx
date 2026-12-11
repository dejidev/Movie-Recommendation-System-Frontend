import { Suspense } from 'react'
import { AnimatedOutlet } from './AnimatedOutlet'
import { FullPageLoader } from './FullPageLoader'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

// Tabs that live on one page: switching between them animates inside the page, not the whole page.
const pageKey = (path: string) => (path.startsWith('/me/') ? '/me' : path)

/** Header + page + footer for every page except the landing page. */
export function AppLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader />
      <main id="main" tabIndex={-1} className="flex-1 pt-24 outline-none">
        <Suspense fallback={<FullPageLoader />}>
          <AnimatedOutlet routeKey={pageKey} />
        </Suspense>
      </main>
      <SiteFooter />
    </div>
  )
}
