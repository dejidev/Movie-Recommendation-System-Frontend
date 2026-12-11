import { useState } from 'react'

/**
 * TMDB's official logo, required by their attribution terms. The file lives at public/brand/tmdb.svg
 * (download it from themoviedb.org/about/logos-attribution). Until it's there, a plain text badge stands in.
 */
export function TmdbLogo() {
  const [missing, setMissing] = useState(false)
  return (
    <a href="https://www.themoviedb.org/" target="_blank" rel="noreferrer" className="shrink-0" aria-label="The Movie Database (TMDB)">
      {missing ? (
        <span className="rounded-md bg-gradient-to-r from-[#90cea1] to-[#01b4e4] px-2 py-0.5 font-bold text-[#0d253f]">TMDB</span>
      ) : (
        <img src="/brand/tmdb.svg" alt="TMDB" className="h-3.5 w-auto" onError={() => setMissing(true)} />
      )}
    </a>
  )
}
