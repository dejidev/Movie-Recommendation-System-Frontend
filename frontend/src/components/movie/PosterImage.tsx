import { useState } from 'react'
import { cn } from '../../lib/cn'
import { posterSrcSet, posterUrl } from '../../lib/images'
import { fallbackPosterArt } from '../../lib/posterArt'

type PosterImageProps = {
  path: string | null
  title: string
  seed: string
  /** Load immediately (first row) instead of lazily. */
  priority?: boolean
  /** How wide the poster is drawn, for picking an image size. Defaults to a grid card. */
  sizes?: string
  className?: string
}

/**
 * Poster that appears as a tiny blurred image first, then sharpens when the full one loads.
 * Movies without a poster get generated art.
 */
export function PosterImage({
  path,
  title,
  seed,
  priority,
  sizes = '(min-width: 1280px) 230px, (min-width: 768px) 25vw, (min-width: 640px) 33vw, 50vw',
  className,
}: PosterImageProps) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const full = posterUrl(path, 'w500')
  const tiny = posterUrl(path, 'w92')

  if (!full || failed) {
    return <img src={fallbackPosterArt(title, seed)} alt={`${title} poster`} className={cn('size-full object-cover', className)} />
  }

  return (
    <>
      <img
        src={tiny!}
        alt=""
        aria-hidden
        className={cn('absolute inset-0 size-full scale-110 object-cover blur-xl transition-opacity duration-700', loaded && 'opacity-0')}
      />
      <img
        src={full}
        srcSet={posterSrcSet(path)}
        sizes={sizes}
        alt={`${title} poster`}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={cn(
          'relative size-full object-cover transition-[opacity,transform,filter] duration-700 ease-[var(--ease-cinematic)]',
          loaded ? 'opacity-100 blur-0' : 'opacity-0 blur-md',
          className,
        )}
      />
    </>
  )
}
