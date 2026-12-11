// TMDB returns image paths, not URLs. Build them here.
const TMDB_IMAGE_BASE = 'https://image.tmdb.org/t/p/'

export type ImageSize = 'w92' | 'w185' | 'w300' | 'w342' | 'w500' | 'w780' | 'w1280' | 'original'

export function tmdbImage(path: string | null | undefined, size: ImageSize) {
  return path ? `${TMDB_IMAGE_BASE}${size}${path}` : null
}

export const posterUrl = (path: string | null | undefined, size: ImageSize = 'w500') => tmdbImage(path, size)
export const backdropUrl = (path: string | null | undefined, size: ImageSize = 'w1280') => tmdbImage(path, size)
/** Poster widths for srcset; the browser picks one for the card's size and screen density. */
export function posterSrcSet(path: string | null | undefined) {
  if (!path) return undefined
  return (['w185', 'w342', 'w500', 'w780'] as const).map((s) => `${TMDB_IMAGE_BASE}${s}${path} ${s.slice(1)}w`).join(', ')
}

/** Backdrop widths for srcset. */
export function backdropSrcSet(path: string | null | undefined) {
  if (!path) return undefined
  return (['w780', 'w1280'] as const).map((s) => `${TMDB_IMAGE_BASE}${s}${path} ${s.slice(1)}w`).join(', ')
}

export const logoUrl = (path: string | null | undefined) => tmdbImage(path, 'w92')
export const profileUrl = (path: string | null | undefined) => tmdbImage(path, 'w185')

export const youtubeEmbedUrl = (key: string, autoplay = false) =>
  `https://www.youtube.com/embed/${key}?rel=0&modestbranding=1&playsinline=1${autoplay ? "&autoplay=1" : ""}`

export const youtubeThumbUrl = (key: string) => `https://i.ytimg.com/vi/${key}/maxresdefault.jpg`
export const youtubeThumbFallbackUrl = (key: string) => `https://i.ytimg.com/vi/${key}/hqdefault.jpg`
