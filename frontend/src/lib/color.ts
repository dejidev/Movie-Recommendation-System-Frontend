// Pulls a vivid accent colour out of a poster, used to tint each movie page.

/** "r g b", for use as rgb(var / alpha). The site's gold. */
export const DEFAULT_TINT = '242 181 68'

const cache = new Map<string, string>()

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const hue = (p: number, q: number, t: number) => {
    if (t < 0) t += 1
    if (t > 1) t -= 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  return [hue(p, q, h + 1 / 3), hue(p, q, h), hue(p, q, h - 1 / 3)].map((v) => Math.round(v * 255)) as [number, number, number]
}

/**
 * Average the poster's pixels, weighting saturated, mid-bright ones most (so a red title card
 * beats a grey sky), then lift it so it glows on a dark page. Falls back to gold if the image
 * can't be read.
 */
export function extractTint(url: string | null): Promise<string> {
  if (!url) return Promise.resolve(DEFAULT_TINT)
  const hit = cache.get(url)
  if (hit) return Promise.resolve(hit)

  return new Promise((resolve) => {
    const img = new Image()
    img.crossOrigin = 'anonymous'
    img.onload = () => {
      try {
        const w = 24
        const h = 36
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d', { willReadFrequently: true })!
        ctx.drawImage(img, 0, 0, w, h)
        const px = ctx.getImageData(0, 0, w, h).data
        let r = 0
        let g = 0
        let b = 0
        let total = 0
        for (let i = 0; i < px.length; i += 4) {
          const max = Math.max(px[i], px[i + 1], px[i + 2])
          const min = Math.min(px[i], px[i + 1], px[i + 2])
          const sat = max === 0 ? 0 : (max - min) / max
          const lum = max / 255
          const weight = sat * sat * (lum > 0.2 && lum < 0.95 ? 1 : 0.1) + 0.002
          r += px[i] * weight
          g += px[i + 1] * weight
          b += px[i + 2] * weight
          total += weight
        }
        const [hue, s, l] = rgbToHsl(r / total, g / total, b / total)
        const tint = hslToRgb(hue, Math.max(s, 0.55), Math.min(Math.max(l, 0.5), 0.62)).join(' ')
        cache.set(url, tint)
        resolve(tint)
      } catch {
        resolve(DEFAULT_TINT) // canvas blocked (no CORS)
      }
    }
    img.onerror = () => resolve(DEFAULT_TINT)
    img.src = url
  })
}
