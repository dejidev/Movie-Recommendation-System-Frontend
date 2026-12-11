// Country names, flags and the viewer's chosen country for "Where to watch".

const names = (() => {
  try {
    return new Intl.DisplayNames(['en'], { type: 'region' })
  } catch {
    return null
  }
})()

export function countryName(code: string) {
  try {
    return names?.of(code.toUpperCase()) ?? code
  } catch {
    return code
  }
}

/** Regional-indicator emoji flag, e.g. NG → 🇳🇬. */
export function countryFlag(code: string) {
  return code
    .toUpperCase()
    .replace(/[A-Z]/g, (c) => String.fromCodePoint(127397 + c.charCodeAt(0)))
}

/** Shown first in pickers and suggested when a film isn't listed in the chosen country. */
export const PREFERRED_COUNTRIES = ['NG', 'US', 'GB', 'CA', 'ZA', 'GH', 'KE', 'IN', 'AU', 'IE', 'DE', 'FR']

const KEY = 'mc-country'

export function getSavedCountry() {
  try {
    const saved = localStorage.getItem(KEY)
    return saved && /^[A-Z]{2}$/.test(saved) ? saved : 'NG'
  } catch {
    return 'NG'
  }
}

export function saveCountry(code: string) {
  try {
    localStorage.setItem(KEY, code)
  } catch {
    /* not remembered; that's fine */
  }
}
