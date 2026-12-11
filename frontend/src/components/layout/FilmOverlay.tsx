/** App-wide film grain and vignette. Purely decorative, never blocks clicks. */
export function FilmOverlay() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100] overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_55%,rgb(0_0_0/0.4)_100%)]" />
      <div className="film-grain absolute -inset-1/2 animate-grain opacity-[0.055]" />
    </div>
  )
}
