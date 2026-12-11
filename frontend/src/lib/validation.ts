// Client-side checks that mirror the backend's rules, so most mistakes are caught before sending.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export function validateEmail(email: string) {
  if (!email.trim()) return 'Enter your email address'
  if (!EMAIL.test(email.trim())) return 'Invalid email address'
}

export function validatePassword(password: string) {
  if (!password) return 'Enter a password'
  if (password.length < 8) return 'Password must be at least 8 characters'
  if (password.length > 72) return 'Password must be at most 72 characters'
}

export function validateName(name: string) {
  if (name.trim().length > 100) return 'Name must be at most 100 characters'
}

/** Drops undefined entries, so `Object.keys(errors).length` tells you whether the form is valid. */
export function collectErrors(errors: Record<string, string | undefined>) {
  return Object.fromEntries(Object.entries(errors).filter(([, v]) => v)) as Record<string, string>
}

/** 0–4 for the strength meter: length, then mixing letters, cases, digits and symbols. */
export function passwordScore(password: string) {
  if (password.length < 8) return password.length ? 1 : 0
  let score = 1
  if (password.length >= 12) score++
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++
  return Math.min(score, 4)
}
