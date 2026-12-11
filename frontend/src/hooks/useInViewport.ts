import { useEffect, useState, type RefObject } from 'react'

/** Whether the element is (even partly) on screen. Used to pause 3D rendering. */
export function useInViewport(ref: RefObject<Element | null>, rootMargin = '0px') {
  const [inView, setInView] = useState(true)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin })
    observer.observe(el)
    return () => observer.disconnect()
  }, [ref, rootMargin])
  return inView
}
