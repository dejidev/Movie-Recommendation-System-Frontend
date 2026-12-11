import { useEffect } from 'react'

const SITE = 'Movie Community'

/** Sets the browser tab title for the current page. */
export function useDocumentTitle(title?: string) {
  useEffect(() => {
    document.title = title ? `${title} · ${SITE}` : `${SITE} — Discover, recommend & discuss films`
  }, [title])
}
