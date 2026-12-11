import { useQuery } from '@tanstack/react-query'
import { DEFAULT_TINT, extractTint } from '../lib/color'
import { posterUrl } from '../lib/images'

/** The movie's accent colour as "r g b" (gold until it's worked out). */
export function usePosterTint(posterPath: string | null | undefined) {
  const url = posterUrl(posterPath, 'w92')
  const { data } = useQuery({
    queryKey: ['tint', url],
    queryFn: () => extractTint(url),
    enabled: !!url,
    staleTime: Infinity,
    gcTime: Infinity,
  })
  return data ?? DEFAULT_TINT
}
