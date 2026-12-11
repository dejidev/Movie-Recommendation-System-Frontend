import { Link } from 'react-router-dom'
import { Film } from 'lucide-react'

export function Logo({ onClick }: { onClick?: () => void }) {
  return (
    <Link to="/" onClick={onClick} className="group flex items-center gap-2.5 rounded-xl" aria-label="Movie Community home">
      <span className="grid size-9 place-items-center rounded-xl bg-accent text-accent-ink shadow-glow transition-transform duration-300 group-hover:rotate-[-8deg]">
        <Film className="size-[18px]" strokeWidth={2.2} />
      </span>
      <span className="font-display text-lg font-bold tracking-tight">
        Movie<span className="text-accent">Community</span>
      </span>
    </Link>
  )
}
