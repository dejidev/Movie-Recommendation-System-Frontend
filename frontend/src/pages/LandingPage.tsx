import { useEffect, useRef, useState } from 'react'
import { ScrollTrigger } from '../lib/gsap'
import { prefersReducedMotion } from '../lib/device'
import { getLenis, scrollToTop } from '../lib/lenis'
import { IntroCurtain } from '../components/landing/IntroCurtain'
import { SiteHeader } from '../components/layout/SiteHeader'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { Hero } from '../components/landing/Hero'
import { Manifesto } from '../components/landing/Manifesto'
import { Features } from '../components/landing/Features'
import { TrendingRail } from '../components/landing/TrendingRail'
import { HowTrendingWorks } from '../components/landing/HowTrendingWorks'
import { FinalCta } from '../components/landing/FinalCta'
import { TrendingHereSection } from '../components/home/TrendingHereSection'
import { MostRecommendedSection } from '../components/home/MostRecommendedSection'
import { PopularSection } from '../components/home/PopularSection'

const INTRO_KEY = 'mc-intro-seen'

function shouldPlayIntro() {
  if (prefersReducedMotion()) return false
  try {
    return sessionStorage.getItem(INTRO_KEY) !== '1'
  } catch {
    return true
  }
}

/** The public landing page (/). The intro curtain plays once per browser session. */
export default function LandingPage() {
  const [intro, setIntro] = useState(shouldPlayIntro)
  const [ready, setReady] = useState(!intro)
  const mainRef = useRef<HTMLElement>(null)
  useDocumentTitle()

  useEffect(() => {
    scrollToTop(true)
  }, [])

  // Keep the pinned and scrubbed sections in step with smooth scrolling.
  useEffect(() => {
    const lenis = getLenis()
    if (!lenis) return
    return lenis.on('scroll', ScrollTrigger.update)
  }, [])

  // Pinned sections measure the page. Rails load at different times and change its height,
  // so re-measure (once things settle) whenever it does.
  useEffect(() => {
    const main = mainRef.current
    if (!main) return
    let timer = 0
    const observer = new ResizeObserver(() => {
      clearTimeout(timer)
      timer = window.setTimeout(() => ScrollTrigger.refresh(), 150)
    })
    observer.observe(main)
    return () => {
      clearTimeout(timer)
      observer.disconnect()
    }
  }, [])

  return (
    <>
      {intro && (
        <IntroCurtain
          onReveal={() => setReady(true)}
          onFinish={() => {
            setIntro(false)
            try {
              sessionStorage.setItem(INTRO_KEY, '1')
            } catch {
              /* private mode: the intro just plays again next time */
            }
          }}
        />
      )}
      <SiteHeader visible={ready} />
      <main id="main" tabIndex={-1} ref={mainRef} className="outline-none">
        <Hero ready={ready} />
        <Manifesto />
        <TrendingRail />
        <TrendingHereSection />
        <HowTrendingWorks />
        <MostRecommendedSection />
        <Features />
        <PopularSection />
        <FinalCta />
      </main>
    </>
  )
}
