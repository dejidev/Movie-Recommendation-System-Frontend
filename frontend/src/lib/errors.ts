import type { ApiError } from '../types/api'

/** A failed API request. `response` is missing when the server couldn't be reached. */
export class HttpError extends Error {
  readonly url: string
  readonly response?: { status: number; data: unknown }
  readonly code?: 'TIMEOUT' | 'NETWORK'

  constructor(url: string, response?: { status: number; data: unknown }, code?: 'TIMEOUT' | 'NETWORK', cause?: unknown) {
    super(response ? `Request to ${url} failed with ${response.status}` : `Request to ${url} failed (${code})`, { cause })
    this.name = 'HttpError'
    this.url = url
    this.response = response
    this.code = code
  }
}

const isHttpError = (error: unknown): error is HttpError => error instanceof HttpError

/** The JSON body of an error response, if it looks like the API's error shape. */
function body(error: HttpError): ApiError | undefined {
  const data = error.response?.data
  return data && typeof data === 'object' ? (data as ApiError) : undefined
}

/** HTTP status of a failed request, or undefined for network errors and non-HTTP errors. */
export function getStatus(error: unknown): number | undefined {
  return isHttpError(error) ? error.response?.status : undefined
}

/** A message that's safe and useful to show the user, following the API guide's status table. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (!isHttpError(error)) return fallback
  if (!error.response) {
    return error.code === 'TIMEOUT'
      ? 'The server took too long to respond. Please try again.'
      : 'Can’t reach the server. Check your connection and try again.'
  }
  const { status } = error.response
  const data = body(error)
  const message = typeof data?.message === 'string' ? data.message : undefined
  if (status === 502) return 'Movie data is temporarily unavailable. Try again shortly.'
  if (status >= 500) return 'Something went wrong on our side. Please try again.'
  if (status === 429) return message ? `${message} Please wait a moment.` : 'Too many attempts. Please wait a moment and try again.'
  return message ?? fallback
}

/** Validation errors from a 400, keyed by field name (first message per field). */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (!isHttpError(error) || error.response?.status !== 400) return {}
  const fields: Record<string, string> = {}
  for (const e of body(error)?.errors ?? []) fields[e.field] ??= e.message
  return fields
}

/** A 403 caused by an unverified email (as opposed to a role or ownership problem). */
export function isEmailNotVerifiedError(error: unknown) {
  return (
    isHttpError(error) &&
    error.response?.status === 403 &&
    /verif/i.test(body(error)?.message ?? '')
  )
}
