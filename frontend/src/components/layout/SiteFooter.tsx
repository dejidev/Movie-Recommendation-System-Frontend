import { Link } from 'react-router-dom'
import { Logo } from './Logo'
import { TmdbLogo } from './TmdbLogo'

/** Site footer with the TMDB and JustWatch credits the API terms require. */
export function SiteFooter() {
  return (
    <footer className="border-t border-line">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted">
            Discover, recommend and discuss films. We never host movies or link to unofficial copies.
          </p>
        </div>
        <nav aria-label="Explore" className="flex flex-col gap-3 text-sm text-muted">
          <span className="text-xs uppercase tracking-[0.25em] text-subtle">Explore</span>
          <Link className="w-fit hover:text-fg" to="/movies">Browse movies</Link>
          <Link className="w-fit hover:text-fg" to="/trending">Trending</Link>
          <Link className="w-fit hover:text-fg" to="/top">Most recommended</Link>
        </nav>
        <nav aria-label="About" className="flex flex-col gap-3 text-sm text-muted">
          <span className="text-xs uppercase tracking-[0.25em] text-subtle">About</span>
          <Link className="w-fit hover:text-fg" to="/about">About & credits</Link>
          <Link className="w-fit hover:text-fg" to="/register">Join</Link>
          <Link className="w-fit hover:text-fg" to="/login">Log in</Link>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-5 py-6 text-xs text-subtle sm:flex-row sm:items-center sm:justify-between sm:px-8">
          <p className="flex items-center gap-3">
            <TmdbLogo />
            This product uses the TMDB API but is not endorsed or certified by TMDB.
          </p>
          <p>Where-to-watch data: JustWatch.</p>
        </div>
      </div>
    </footer>
  )
}
