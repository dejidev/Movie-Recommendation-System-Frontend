import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { DropdownMenu } from 'radix-ui'
import { AnimatePresence, motion } from 'motion/react'
import { Bookmark, Eye, LogOut, Shield, UserRound } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '../../auth/useAuth'
import { duration, ease } from '../../theme/motion'
import { Avatar, Badge } from '../ui'
import type { User } from '../../types/api'

const item =
  'flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted outline-none transition-colors data-[highlighted]:bg-white/[0.06] data-[highlighted]:text-fg [&_svg]:size-4'

/** Avatar button with the account dropdown. */
export function AccountMenu({ user }: { user: User }) {
  const { logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)

  async function handleLogout() {
    await logout()
    toast('You’re logged out. See you at the next screening.')
    navigate('/')
  }

  return (
    <DropdownMenu.Root open={open} onOpenChange={setOpen} modal={false}>
      <DropdownMenu.Trigger asChild>
        <button className="rounded-full transition-transform hover:scale-105" aria-label="Account menu">
          <Avatar user={user} />
        </button>
      </DropdownMenu.Trigger>
      <AnimatePresence>
        {open && (
          <DropdownMenu.Portal forceMount>
            <DropdownMenu.Content asChild forceMount align="end" sideOffset={12}>
              <motion.div
                initial={{ opacity: 0, y: -8, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6, scale: 0.98 }}
                transition={{ duration: duration.fast * 1.5, ease: ease.out }}
                className="glass-strong z-50 w-72 origin-top-right rounded-2xl p-2 shadow-panel"
              >
                <div className="flex items-center gap-3 px-3 py-3">
                  <Avatar user={user} className="size-10" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{user.name ?? 'Movie lover'}</p>
                    <p className="truncate text-xs text-subtle">{user.email}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 px-3 pb-3">
                  {isAdmin && <Badge tone="cool">Admin</Badge>}
                  {user.isEmailVerified ? <Badge tone="success">Verified</Badge> : <Badge tone="accent">Email not verified</Badge>}
                </div>
                <DropdownMenu.Separator className="my-1 h-px bg-line" />
                <DropdownMenu.Item asChild className={item}>
                  <Link to="/me/watchlist">
                    <Bookmark /> Watchlist
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Item asChild className={item}>
                  <Link to="/me/watched">
                    <Eye /> Watched
                  </Link>
                </DropdownMenu.Item>
                <DropdownMenu.Item asChild className={item}>
                  <Link to="/account">
                    <UserRound /> Account
                  </Link>
                </DropdownMenu.Item>
                {isAdmin && (
                  <DropdownMenu.Item asChild className={item}>
                    <Link to="/admin/users">
                      <Shield /> Admin · Users
                    </Link>
                  </DropdownMenu.Item>
                )}
                <DropdownMenu.Separator className="my-1 h-px bg-line" />
                <DropdownMenu.Item className={item} onSelect={handleLogout}>
                  <LogOut /> Log out
                </DropdownMenu.Item>
              </motion.div>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        )}
      </AnimatePresence>
    </DropdownMenu.Root>
  )
}
