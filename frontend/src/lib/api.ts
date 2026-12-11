import { HttpError, isEmailNotVerifiedError } from './errors'
import { nudgeVerifyBanner } from './events'

// Single API client for the whole app. Point VITE_API_URL at the backend.
//
// Auth uses the httpOnly `jwt` cookie the backend sets on login (credentials: 'include').
// That cookie is SameSite=Strict, so it only works when the site and the API share a domain
// (e.g. app.example.com + api.example.com). On different domains, build with VITE_AUTH_MODE=bearer
// and the token from login is kept in localStorage and sent as a Bearer header instead.
export const USE_BEARER = import.meta.env.VITE_AUTH_MODE === 'bearer'

const TOKEN_KEY = 'mc-token'

/** Token storage, only used in Bearer mode. */
export const tokenStore = {
  get() {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  },
  set(token: string | undefined) {
    if (!USE_BEARER || !token) return
    try {
      localStorage.setItem(TOKEN_KEY, token)
    } catch {
      /* storage blocked: the session lasts until reload */
    }
  },
  clear() {
    try {
      localStorage.removeItem(TOKEN_KEY)
    } catch {
      /* nothing stored */
    }
  },
}

const BASE_URL = String(import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '')
const TIMEOUT_MS = 15_000

// 401s on these mean "wrong password" or "not logged in yet", not "your session expired".
const EXPECTED_401 = ['/auth/me', '/auth/login', '/auth/google', '/auth/change-password']

let unauthorizedHandler: (() => void) | null = null

/** Register what happens when a request fails because the session expired. Returns an unsubscribe. */
export function onUnauthorized(handler: () => void) {
  unauthorizedHandler = handler
  return () => {
    if (unauthorizedHandler === handler) unauthorizedHandler = null
  }
}

// Any flat object of query values (typed query interfaces included).
type Params = { [key: string]: string | number | boolean | null | undefined } | object
type RequestOptions = { params?: Params }

function buildUrl(path: string, params?: Params) {
  const url = new URL(BASE_URL + path, window.location.origin)
  for (const [key, value] of Object.entries(params ?? {}) as [string, unknown][]) {
    if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, String(value))
  }
  return url.toString()
}

async function request<T>(method: string, path: string, body?: unknown, options?: RequestOptions): Promise<{ data: T; status: number }> {
  const headers: Record<string, string> = { Accept: 'application/json' }
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  if (USE_BEARER) {
    const token = tokenStore.get()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  const controller = new AbortController()
  const timer = window.setTimeout(() => controller.abort(), TIMEOUT_MS)
  let response: Response
  try {
    response = await fetch(buildUrl(path, options?.params), {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
      credentials: USE_BEARER ? 'same-origin' : 'include',
      signal: controller.signal,
    })
  } catch (cause) {
    throw new HttpError(path, undefined, controller.signal.aborted ? 'TIMEOUT' : 'NETWORK', cause)
  } finally {
    window.clearTimeout(timer)
  }

  const text = await response.text()
  let data: unknown = undefined
  if (text) {
    try {
      data = JSON.parse(text)
    } catch {
      data = text
    }
  }

  if (!response.ok) {
    const error = new HttpError(path, { status: response.status, data })
    if (response.status === 401 && !EXPECTED_401.some((p) => path.startsWith(p))) unauthorizedHandler?.()
    if (isEmailNotVerifiedError(error)) nudgeVerifyBanner()
    throw error
  }
  return { data: data as T, status: response.status }
}

/** The app's API client: JSON in and out, cookies (or a Bearer token), 15s timeout. */
export const api = {
  get: <T>(path: string, options?: RequestOptions) => request<T>('GET', path, undefined, options),
  delete: <T>(path: string, options?: RequestOptions) => request<T>('DELETE', path, undefined, options),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('POST', path, body ?? {}, options),
  put: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('PUT', path, body ?? {}, options),
  patch: <T>(path: string, body?: unknown, options?: RequestOptions) => request<T>('PATCH', path, body ?? {}, options),
}
