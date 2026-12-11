import { useEffect, useState } from 'react'

/** True once web fonts have loaded (canvas drawing needs them). */
export function useFontsReady() {
  const [ready, setReady] = useState(() => typeof document !== 'undefined' && document.fonts?.status === 'loaded')
  useEffect(() => {
    if (ready || !document.fonts) return
    let alive = true
    document.fonts.load('700 64px "Bricolage Grotesque Variable"').finally(() => alive && setReady(true))
    return () => {
      alive = false
    }
  }, [ready])
  return ready
}
