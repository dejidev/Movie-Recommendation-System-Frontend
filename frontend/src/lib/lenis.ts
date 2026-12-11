import type Lenis from 'lenis'

let lenisInstance: Lenis | null = null

/** Set by <SmoothScroll>. */
export function setLenis(instance: Lenis | null) {
  lenisInstance = instance
}

/** The running Lenis instance, or null when smooth scrolling is off (reduced motion). */
export const getLenis = () => lenisInstance

/** Scroll to the top of the page, smoothly when Lenis is running. */
export function scrollToTop(immediate = false) {
  if (lenisInstance) lenisInstance.scrollTo(0, { immediate })
  else window.scrollTo({ top: 0, behavior: immediate ? 'auto' : 'smooth' })
}

/** Smoothly bring an element into view, leaving room for the sticky header. */
export function scrollToElement(el: HTMLElement, offset = -140) {
  if (lenisInstance) lenisInstance.scrollTo(el, { offset })
  else el.scrollIntoView({ behavior: 'smooth', block: 'center' })
}
