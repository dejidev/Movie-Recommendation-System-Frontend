import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Dialog } from 'radix-ui'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, Search, X } from 'lucide-react'
import { useAuth } from '../../auth/useAuth'
import { getLenis } from '../../lib/lenis'
import { ease } from '../../theme/motion'
import { useQuickSearch } from '../search/useQuickSearch'
import { Button } from '../ui'
import { Logo } from './Logo'
import { mainLinks } from './navLinks'

/** Full-screen menu for small screens: big staggered links, search and account actions. */
export function MobileMenu() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  const { user, isAdmin, logout } = useAuth()
  const search = useQuickSearch()

  // Close when navigating.
  const [lastPath, setLastPath] = useState(pathname)
  if (pathname !== lastPath) {
    setLastPath(pathname)
    setOpen(false)
  }

  useEffect(() => {
    if (!open) return
    getLenis()?.stop()
    return () => getLenis()?.start()
  }, [open])

  const links = [
    ...mainLinks,
    ...(user
      ? [
          { to: '/me/watchlist', label: 'Watchlist' },
          { to: '/me/watched', label: 'Watched' },
          { to: '/account', label: 'Account' },
          ...(isAdmin ? [{ to: '/admin/users', label: 'Admin' }] : []),
        ]
      : []),
  ]

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="icon-sm" className="md:hidden" aria-label="Open menu">
          <Menu />
        </Button>
      </Dialog.Trigger>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.div
                className="fixed inset-0 z-[60] flex flex-col overflow-y-auto bg-bg/95 px-5 pb-8 pt-6 backdrop-blur-xl"
                initial={{ clipPath: 'circle(0% at 100% 0%)' }}
                animate={{ clipPath: 'circle(150% at 100% 0%)' }}
                exit={{ clipPath: 'circle(0% at 100% 0%)' }}
                transition={{ duration: 0.7, ease: ease.cinematic }}
                data-lenis-prevent
              >
                <Dialog.Title className="sr-only">Menu</Dialog.Title>
                <div className="flex items-center justify-between">
                  <Logo onClick={() => setOpen(false)} />
                  <Dialog.Close asChild>
                    <Button variant="secondary" size="icon-sm" aria-label="Close menu">
                      <X />
                    </Button>
                  </Dialog.Close>
                </div>

                <button
                  onClick={() => {
                    setOpen(false)
                    search.open()
                  }}
                  className="mt-8 flex h-12 items-center gap-3 rounded-xl border border-line bg-white/[0.03] px-4 text-sm text-subtle"
                >
                  <Search className="size-4" /> Search movies…
                </button>

                <nav aria-label="Mobile" className="mt-8 flex flex-col">
                  {links.map((l, i) => (
                    <motion.div
                      key={l.to}
                      initial={{ opacity: 0, y: 24 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.15 + i * 0.05, duration: 0.6, ease: ease.cinematic }}
                    >
                      <Link
                        to={l.to}
                        className={`block border-b border-line py-4 font-display text-3xl font-semibold tracking-tight transition-colors ${
                          pathname.startsWith(l.to) ? 'text-accent' : 'hover:text-accent'
                        }`}
                      >
                        {l.label}
                      </Link>
                    </motion.div>
                  ))}
                </nav>

                <motion.div
                  className="mt-auto flex flex-col gap-3 pt-10"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.5 }}
                >
                  {user ? (
                    <Button variant="secondary" size="lg" onClick={() => logout()}>
                      Log out
                    </Button>
                  ) : (
                    <>
                      <Button asChild size="lg">
                        <Link to="/register">Join free</Link>
                      </Button>
                      <Button asChild size="lg" variant="secondary">
                        <Link to="/login">Log in</Link>
                      </Button>
                    </>
                  )}
                </motion.div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  )
}
