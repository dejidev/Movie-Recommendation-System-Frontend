import { Link, NavLink } from 'react-router-dom'
import { motion } from 'motion/react'
import { Search } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import { useHideOnScroll } from '../../hooks/useHideOnScroll'
import { cn } from '../../lib/cn'
import { duration, ease } from '../../theme/motion'
import { useQuickSearch } from '../search/useQuickSearch'
import { Button, Skeleton } from '../ui'
import { AccountMenu } from './AccountMenu'
import { Logo } from './Logo'
import { MobileMenu } from './MobileMenu'
import { mainLinks } from './navLinks'

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

/** Transparent at the top, glass once scrolled; slides away when scrolling down. */
export function SiteHeader({ visible = true }: { visible?: boolean }) {
  const { hidden, scrolled } = useHideOnScroll()
  const { user, status } = useAuth()
  const search = useQuickSearch()


  return (
    <motion.header
      initial={{ y: '-100%', opacity: 0 }}
      animate={visible ? { y: hidden ? '-110%' : '0%', opacity: 1 } : undefined}
      transition={{ duration: duration.slow, ease: ease.cinematic }}
      className="fixed inset-x-0 top-0 z-50 px-3 pt-3 sm:px-6 sm:pt-4"
    >
      <div
        className={cn(
          'mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 rounded-2xl px-4 transition-[background-color,border-color,box-shadow] duration-500 sm:px-5',
          scrolled ? 'glass shadow-panel' : 'border border-transparent',
        )}
      >
        <Logo />

        <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
          {mainLinks.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  'relative rounded-full px-4 py-2 text-sm transition-colors hover:text-fg',
                  isActive ? 'text-fg' : 'text-muted hover:bg-white/5',
                )
              }
            >
              {({ isActive }) => (
                <>
                  {l.label}
                  {isActive && (
                    <motion.span layoutId="nav-active" className="absolute inset-x-4 -bottom-0.5 h-px bg-accent" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={search.open}
            className="hidden h-9 items-center gap-3 rounded-full border border-line bg-white/[0.03] pl-3.5 pr-2 text-sm text-subtle transition hover:border-line-strong hover:text-fg sm:flex"
          >
            <Search className="size-4" />
            <span className="hidden lg:inline">Search</span>
            <kbd className="rounded-md border border-line px-1.5 py-0.5 font-sans text-[10px] text-subtle">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </button>
          <Button variant="ghost" size="icon-sm" className="sm:hidden" onClick={search.open} aria-label="Search movies">
            <Search />
          </Button>

          {status === 'loading' ? (
            <Skeleton className="size-9 rounded-full" />
          ) : user ? (
            <AccountMenu user={user} />
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/login">Log in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/register">Join free</Link>
              </Button>
            </>
          )}
          <MobileMenu />
        </div>
      </div>
    </motion.header>
  )
}
