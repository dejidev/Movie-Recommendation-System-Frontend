import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { Marquee, Reveal, TextReveal } from '../motion'
import { Button } from '../ui'
import { SiteFooter } from '../layout/SiteFooter'

const genres = ['Action', 'Drama', 'Science Fiction', 'Thriller', 'Animation', 'Comedy', 'Horror', 'Romance', 'Documentary', 'Mystery', 'Fantasy', 'Crime']

/** Closing call to action over two counter-scrolling genre strips, then the footer. */
export function FinalCta() {
  return (
    <>
      <section aria-label="Join" className="relative overflow-hidden py-28 sm:py-40">
        <div className="pointer-events-none absolute inset-x-0 top-1/2 -z-10 mx-auto h-[500px] max-w-4xl -translate-y-1/2 rounded-full bg-accent/[0.09] blur-[140px]" />

        <div aria-hidden className="space-y-4 opacity-80">
          <Marquee duration={55}>
            {genres.map((g) => (
              <Link
                key={g}
                to={`/movies?genre=${encodeURIComponent(g)}`}
                tabIndex={-1}
                className="font-display text-[clamp(3rem,8vw,7rem)] font-bold leading-none text-transparent transition-colors duration-300 [-webkit-text-stroke:1.5px_rgb(255_255_255/0.14)] hover:text-accent hover:[-webkit-text-stroke:0]"
              >
                {g}
              </Link>
            ))}
          </Marquee>
          <Marquee duration={65} reverse>
            {[...genres].reverse().map((g) => (
              <span key={g} className="font-display text-[clamp(3rem,8vw,7rem)] font-bold leading-none text-white/[0.06]">
                {g}
              </span>
            ))}
          </Marquee>
        </div>

        <div className="mx-auto mt-20 max-w-3xl px-5 text-center sm:px-8">
          <TextReveal text="The lights are going down. Take your seat." className="text-display font-bold" />
          <Reveal delay={0.25} className="mx-auto mt-6 max-w-md text-muted">
            Free to join. Verify your email and you can recommend, comment and build your watchlist straight away.
          </Reveal>
          <Reveal delay={0.4} className="mt-10 flex flex-wrap justify-center gap-3">
            <Button asChild size="lg" magnetic>
              <Link to="/register">
                Create your free account <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="lg" variant="ghost">
              <Link to="/login">I already have one</Link>
            </Button>
          </Reveal>
        </div>
      </section>

      <SiteFooter />
    </>
  )
}
