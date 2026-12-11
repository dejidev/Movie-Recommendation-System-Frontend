// Remembers where a poster was on screen when its card was clicked, so the movie page
// can fly the poster from that spot into place (a shared-element transition across routes).

export type PosterOrigin = { tmdbId: number; rect: DOMRect; src: string | null; at: number }

let origin: PosterOrigin | null = null

export function recordPosterOrigin(tmdbId: number, el: Element | null, src: string | null) {
  if (!el) return
  // Reuse the exact image the card is showing (from its srcset), which is already downloaded.
  const shown = el.querySelector<HTMLImageElement>('img:not([aria-hidden])')?.currentSrc
  origin = { tmdbId, rect: el.getBoundingClientRect(), src: shown || src, at: Date.now() }
}

/** The recorded origin for this movie, if it was clicked in the last few seconds. Safe to read twice (StrictMode). */
export function peekPosterOrigin(tmdbId: number) {
  const o = origin
  return o && o.tmdbId === tmdbId && Date.now() - o.at < 4000 ? o : null
}

/** Forget the origin once the flight has played. */
export function clearPosterOrigin() {
  origin = null
}
