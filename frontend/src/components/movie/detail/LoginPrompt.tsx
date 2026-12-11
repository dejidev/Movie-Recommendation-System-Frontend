import { Link, useLocation } from 'react-router-dom'
import { Button, Dialog } from '../../ui'

/** Shown when a guest tries something that needs an account; brings them back here afterwards. */
export function LoginPrompt({ reason, onClose }: { reason: string | null; onClose: () => void }) {
  const { pathname, search } = useLocation()
  const next = encodeURIComponent(pathname + search)
  return (
    <Dialog
      open={!!reason}
      onOpenChange={(open) => !open && onClose()}
      title="Join the community"
      description={`${reason ?? ''} It’s free, and takes a few seconds.`}
    >
      <div className="flex flex-col gap-3 sm:flex-row">
        <Button asChild className="flex-1">
          <Link to={`/register?next=${next}`}>Create free account</Link>
        </Button>
        <Button asChild variant="secondary" className="flex-1">
          <Link to={`/login?next=${next}`}>Log in</Link>
        </Button>
      </div>
    </Dialog>
  )
}
