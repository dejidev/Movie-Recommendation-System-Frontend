/** The `?next=` target after logging in, limited to paths on this site. */
export function safeNext(search: URLSearchParams, fallback = '/') {
  const next = search.get('next')
  return next && next.startsWith('/') && !next.startsWith('//') ? next : fallback
}
