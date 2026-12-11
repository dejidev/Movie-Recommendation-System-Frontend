import type { Movie } from '../types/api'
import { posterUrl } from './images'

/** A poster as the landing page shows it: a real movie, or generated sample art. */
export type LandingPoster = {
  id: string
  title: string
  year: string | null
  rating: number | null
  posterUrl: string | null
  href: string | null
  palette: [string, string]
}

const palettes: [string, string][] = [
  ['#2a1a4a', '#f2b544'],
  ['#0b2a3a', '#4fd1c5'],
  ['#3a0d1a', '#ff6464'],
  ['#14213d', '#8c7dff'],
  ['#1f2a1a', '#c3e88d'],
  ['#2b1408', '#ff9f43'],
  ['#0d0d1f', '#e0aaff'],
  ['#102a2a', '#ffd166'],
]

export function movieToPoster(movie: Movie, i: number): LandingPoster {
  return {
    id: movie.id,
    title: movie.title,
    year: movie.releaseDate?.slice(0, 4) ?? null,
    rating: movie.tmdbRating,
    posterUrl: posterUrl(movie.posterPath),
    href: `/movies/${movie.tmdbId}`,
    palette: palettes[i % palettes.length],
  }
}

// Shown only when the API can't be reached. Invented titles, clearly sample art.
const sampleTitles = [
  'Midnight Signal', 'The Last Projection', 'Paper Moons', 'Low Tide', 'Glass Hours', 'Neon Saints',
  'The Long Orbit', 'Ember Season', 'Velvet Static', 'North of Nowhere', 'After the Credits', 'Small Gods',
  'Halflight', 'Wild Frequencies', 'Dust & Gold', 'The Quiet Year',
]

export const samplePosters: LandingPoster[] = sampleTitles.map((title, i) => ({
  id: `sample-${i}`,
  title,
  year: null,
  rating: null,
  posterUrl: null,
  href: null,
  palette: palettes[i % palettes.length],
}))

function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line)
      line = word
    } else line = test
  }
  if (line) lines.push(line)
  return lines
}

/**
 * Draws poster art onto a 512×768 canvas: a gradient, one of a few abstract
 * motifs (sun, rings, bands) seeded by the title, and the title set in the display font.
 */
export function drawPosterCanvas(poster: Pick<LandingPoster, 'title' | 'palette'>, canvas = document.createElement('canvas')) {
  const W = 512
  const H = 768
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const [dark, light] = poster.palette
  const seed = hash(poster.title)

  const bg = ctx.createLinearGradient(0, 0, 0, H)
  bg.addColorStop(0, dark)
  bg.addColorStop(1, '#07070a')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, W, H)

  ctx.save()
  const motif = seed % 3
  const cx = W * (0.3 + ((seed >> 3) % 40) / 100)
  const cy = H * (0.3 + ((seed >> 7) % 15) / 100)
  if (motif === 0) {
    const sun = ctx.createRadialGradient(cx, cy, 0, cx, cy, 220)
    sun.addColorStop(0, light)
    sun.addColorStop(0.45, `${light}88`)
    sun.addColorStop(1, `${light}00`)
    ctx.fillStyle = sun
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = '#07070acc'
    ctx.fillRect(0, H * 0.52, W, H)
    ctx.strokeStyle = `${light}55`
    for (let i = 0; i < 9; i++) {
      ctx.lineWidth = 1 + i * 0.4
      ctx.beginPath()
      ctx.moveTo(0, H * 0.52 + i * i * 4)
      ctx.lineTo(W, H * 0.52 + i * i * 4)
      ctx.stroke()
    }
  } else if (motif === 1) {
    ctx.globalCompositeOperation = 'lighter'
    for (let i = 12; i > 0; i--) {
      ctx.strokeStyle = `${light}${Math.round(12 + i * 4).toString(16)}`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(cx, cy, i * 22, 0, Math.PI * 2)
      ctx.stroke()
    }
    const core = ctx.createRadialGradient(cx, cy, 0, cx, cy, 90)
    core.addColorStop(0, light)
    core.addColorStop(1, `${light}00`)
    ctx.fillStyle = core
    ctx.fillRect(0, 0, W, H)
  } else {
    ctx.translate(W / 2, H / 2)
    ctx.rotate(-0.5 + ((seed >> 5) % 30) / 100)
    for (let i = -6; i < 6; i++) {
      ctx.fillStyle = `${light}${(i + 7).toString(16)}0`
      ctx.fillRect(-W, i * 60, W * 2, 26)
    }
  }
  ctx.restore()

  const shade = ctx.createLinearGradient(0, H * 0.45, 0, H)
  shade.addColorStop(0, '#07070a00')
  shade.addColorStop(1, '#07070af2')
  ctx.fillStyle = shade
  ctx.fillRect(0, 0, W, H)

  ctx.fillStyle = `${light}`
  ctx.font = '600 18px "Inter Variable", sans-serif'
  ctx.letterSpacing = '6px'
  ctx.fillText('A COMMUNITY PICK', 36, 60)

  ctx.fillStyle = '#f5f2eb'
  ctx.font = '700 64px "Bricolage Grotesque Variable", sans-serif'
  ctx.letterSpacing = '-1px'
  const lines = wrapLines(ctx, poster.title.toUpperCase(), W - 72)
  lines.forEach((line, i) => ctx.fillText(line, 36, H - 56 - (lines.length - 1 - i) * 62))

  return canvas
}

const dataUrlCache = new Map<string, string>()

/** Generated art as an image URL, for <img> tags. */
export function posterArtDataUrl(poster: Pick<LandingPoster, 'title' | 'palette'>) {
  const key = poster.title + poster.palette.join()
  let url = dataUrlCache.get(key)
  if (!url) {
    url = drawPosterCanvas(poster).toDataURL('image/jpeg', 0.85)
    dataUrlCache.set(key, url)
  }
  return url
}

/** Generated art for a movie that has no poster, with a colour picked from its id. */
export function fallbackPosterArt(title: string, seed: string) {
  return posterArtDataUrl({ title, palette: palettes[hash(seed) % palettes.length] })
}
