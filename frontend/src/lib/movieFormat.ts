import type { MovieStats } from '../types/api'

/** 148 → "2h 28m". */
export function formatRuntime(minutes: number | null | undefined) {
  if (!minutes) return null
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return h ? `${h}h${m ? ` ${m}m` : ''}` : `${m}m`
}

export function releaseYear(date: string | null | undefined) {
  return date?.slice(0, 4) ?? null
}

export function formatReleaseDate(date: string | null | undefined) {
  if (!date) return null
  const d = new Date(`${date}T00:00:00`)
  return Number.isNaN(d.getTime()) ? null : d.toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' })
}

/** 35210 → "35K". */
export function compactNumber(n: number) {
  return new Intl.NumberFormat(undefined, { notation: 'compact', maximumFractionDigits: 1 }).format(n)
}

/** Share of 👍 among all votes, or null when nobody has voted. */
export function recommendPercent(stats: MovieStats | undefined) {
  if (!stats) return null
  const votes = stats.thumbsUp + stats.thumbsDown
  return votes ? Math.round((stats.thumbsUp / votes) * 100) : null
}
