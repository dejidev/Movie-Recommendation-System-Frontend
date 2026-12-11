import { useState, type ReactNode } from 'react'
import { Bookmark, Film, Mail, Search, Sparkles, ThumbsUp } from 'lucide-react'
import {
  Badge,
  Button,
  Checkbox,
  ConfirmDialog,
  Dialog,
  EmptyState,
  ErrorState,
  Input,
  Pagination,
  PasswordInput,
  Select,
  Skeleton,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  Tooltip,
  toast,
} from '../components/ui'
import {
  CountUp,
  Marquee,
  PageTransition,
  Parallax,
  Reveal,
  RevealGroup,
  RevealItem,
  TextReveal,
  TiltCard,
} from '../components/motion'
import { backdropUrl, posterUrl } from '../lib/images'

// Sample TMDB images (Inception) from the backend guide.
const SAMPLE_POSTER = posterUrl('/oYuLEt3zVCKq57qu2F8dT7NIa6f.jpg')!
const SAMPLE_BACKDROP = backdropUrl('/s3TBrRGB1iav7gFOCNx3H31MoES.jpg')!

const colors = [
  ['bg', 'bg-bg'],
  ['surface', 'bg-surface'],
  ['surface-2', 'bg-surface-2'],
  ['surface-3', 'bg-surface-3'],
  ['fg', 'bg-fg'],
  ['muted', 'bg-muted'],
  ['subtle', 'bg-subtle'],
  ['accent', 'bg-accent'],
  ['accent-strong', 'bg-accent-strong'],
  ['cool', 'bg-cool'],
  ['success', 'bg-success'],
  ['warning', 'bg-warning'],
  ['danger', 'bg-danger'],
] as const

const genres = ['Action', 'Drama', 'Science Fiction', 'Thriller', 'Animation', 'Comedy', 'Horror', 'Romance', 'Documentary']

function Section({ title, kicker, children }: { title: string; kicker: string; children: ReactNode }) {
  return (
    <section className="border-t border-line py-16 sm:py-24">
      <Reveal className="mb-10">
        <p className="mb-3 text-xs font-medium uppercase tracking-[0.25em] text-accent">{kicker}</p>
        <h2 className="text-title font-semibold">{title}</h2>
      </Reveal>
      {children}
    </section>
  )
}

/** Hidden page (/_styleguide) showing every design token and component for review. */
export default function StyleGuidePage() {
  const [tab, setTab] = useState('worldwide')
  const [page, setPage] = useState(4)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [confirmOpen, setConfirmOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [count, setCount] = useState(95)

  return (
    <PageTransition>
      {/* Hero */}
      <header className="relative isolate overflow-hidden">
        <Parallax offset={60} className="absolute inset-0 -z-10">
          <img src={SAMPLE_BACKDROP} alt="" className="size-full object-cover opacity-40" />
        </Parallax>
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-bg/30 via-bg/70 to-bg" />
        <div className="absolute -top-40 left-1/2 -z-10 h-[500px] w-[900px] -translate-x-1/2 rounded-full bg-accent/10 blur-[120px]" />

        <div className="mx-auto max-w-6xl px-4 pb-20 pt-28 sm:px-8 sm:pb-28 sm:pt-40">
          <Reveal>
            <Badge tone="accent">
              <Sparkles /> Design system · Phase 1
            </Badge>
          </Reveal>
          <TextReveal as="h1" immediate delay={0.15} text="The lights go down." className="mt-6 text-hero font-bold" />
          <Reveal delay={0.6} className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Every colour, type style, component and motion pattern the app is built from. Content is the light
            source; everything else stays out of the way.
          </Reveal>
          <Reveal delay={0.8} className="mt-10 flex flex-wrap gap-3">
            <Button size="lg" magnetic>
              <Film /> Primary action
            </Button>
            <Button size="lg" variant="secondary">
              Secondary
            </Button>
          </Reveal>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 sm:px-8">
        {/* Colours */}
        <Section kicker="Tokens" title="Colour">
          <RevealGroup className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
            {colors.map(([name, cls]) => (
              <RevealItem key={name}>
                <div className={`${cls} aspect-square rounded-2xl border border-line`} />
                <p className="mt-2 font-mono text-xs text-muted">{name}</p>
              </RevealItem>
            ))}
          </RevealGroup>
        </Section>

        {/* Type */}
        <Section kicker="Tokens" title="Typography">
          <div className="space-y-8">
            <div>
              <p className="mb-2 font-mono text-xs text-subtle">text-hero · display font</p>
              <p className="font-display text-hero font-bold">Inception</p>
            </div>
            <div>
              <p className="mb-2 font-mono text-xs text-subtle">text-display</p>
              <p className="font-display text-display font-semibold">
                Trending <span className="text-gold">here</span>
              </p>
            </div>
            <div>
              <p className="mb-2 font-mono text-xs text-subtle">text-title</p>
              <p className="font-display text-title font-semibold">Where to watch</p>
            </div>
            <div className="max-w-2xl">
              <p className="mb-2 font-mono text-xs text-subtle">body · Inter</p>
              <p className="text-base leading-relaxed text-muted">
                Cobb, a skilled thief who commits corporate espionage by infiltrating the subconscious of his targets,
                is offered a chance to regain his old life as payment for a task considered to be impossible.
              </p>
            </div>
          </div>
        </Section>

        {/* Buttons */}
        <Section kicker="Components" title="Buttons">
          <div className="flex flex-wrap items-center gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="outline">Outline</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Delete</Button>
            <Button
              loading={loading}
              onClick={() => {
                setLoading(true)
                setTimeout(() => setLoading(false), 1500)
              }}
            >
              Click to load
            </Button>
            <Button disabled>Disabled</Button>
          </div>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Button size="sm">Small</Button>
            <Button size="md">Medium</Button>
            <Button size="lg">Large</Button>
            <Tooltip content="Add to watchlist">
              <Button size="icon" variant="secondary" aria-label="Add to watchlist">
                <Bookmark />
              </Button>
            </Tooltip>
            <Tooltip content="Recommend">
              <Button size="icon" variant="secondary" aria-label="Recommend">
                <ThumbsUp />
              </Button>
            </Tooltip>
            <Button magnetic variant="outline">
              Magnetic (hover me)
            </Button>
          </div>
        </Section>

        {/* Forms */}
        <Section kicker="Components" title="Forms">
          <div className="grid gap-6 md:grid-cols-2">
            <Input label="Email" type="email" placeholder="ada@example.com" icon={<Mail />} />
            <Input label="Search" placeholder="Search movies…" icon={<Search />} hint="Searches all of TMDB by title." />
            <PasswordInput label="Password" placeholder="8–72 characters" />
            <Input label="With error" defaultValue="not-an-email" error="Invalid email address" />
            <Select label="Genre" defaultValue="">
              <option value="">All genres</option>
              {genres.map((g) => (
                <option key={g}>{g}</option>
              ))}
            </Select>
            <div className="flex flex-col justify-end gap-4 pb-1">
              <Checkbox label="Contains spoilers" />
              <Checkbox label="Remember me" defaultChecked />
            </div>
            <div className="md:col-span-2">
              <Textarea label="Join the discussion" placeholder="What did you think?" maxLength={2000} />
            </div>
          </div>
        </Section>

        {/* Navigation & feedback */}
        <Section kicker="Components" title="Tabs, badges & pagination">
          <Tabs value={tab} onValueChange={setTab}>
            <TabsList label="Trending">
              <TabsTrigger value="here">Here</TabsTrigger>
              <TabsTrigger value="worldwide">Worldwide</TabsTrigger>
              <TabsTrigger value="top">Top</TabsTrigger>
            </TabsList>
            <TabsContent value="here" className="mt-4 text-sm text-muted">
              What our community is watching this week.
            </TabsContent>
            <TabsContent value="worldwide" className="mt-4 text-sm text-muted">
              What the world is watching (TMDB).
            </TabsContent>
            <TabsContent value="top" className="mt-4 text-sm text-muted">
              Most recommended by our users.
            </TabsContent>
          </Tabs>

          <div className="mt-8 flex flex-wrap gap-2">
            <Badge>Science Fiction</Badge>
            <Badge tone="accent">★ 8.4</Badge>
            <Badge tone="cool">Trending</Badge>
            <Badge tone="success">Verified</Badge>
            <Badge tone="danger">Spoiler</Badge>
          </div>

          <Pagination className="mt-8 justify-start" page={page} totalPages={12} onPageChange={setPage} />
        </Section>

        {/* Overlays */}
        <Section kicker="Components" title="Dialogs & toasts">
          <div className="flex flex-wrap gap-3">
            <Button variant="secondary" onClick={() => setDialogOpen(true)}>
              Open dialog
            </Button>
            <Button variant="danger" onClick={() => setConfirmOpen(true)}>
              Delete comment…
            </Button>
            <Button variant="secondary" onClick={() => toast.success('Added to your watchlist')}>
              Success toast
            </Button>
            <Button variant="secondary" onClick={() => toast.error("You're posting too fast. Wait a minute.")}>
              Error toast
            </Button>
          </div>
          <Dialog
            open={dialogOpen}
            onOpenChange={setDialogOpen}
            title="Log in to recommend"
            description="Join the community to rate movies, build a watchlist and discuss films."
          >
            <div className="flex gap-3">
              <Button className="flex-1">Log in</Button>
              <Button variant="secondary" className="flex-1">
                Sign up
              </Button>
            </div>
          </Dialog>
          <ConfirmDialog
            open={confirmOpen}
            onOpenChange={setConfirmOpen}
            tone="danger"
            title="Delete this comment?"
            description="This can't be undone. Replies will stay, shown under a [deleted] comment."
            confirmLabel="Delete"
            onConfirm={() => new Promise((r) => setTimeout(r, 1000))}
          />
        </Section>

        {/* Loading & states */}
        <Section kicker="Components" title="Loading, empty & error">
          <div className="grid gap-6 md:grid-cols-[repeat(4,minmax(0,1fr))]">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="space-y-3">
                <Skeleton className="aspect-[2/3] rounded-2xl" />
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            ))}
          </div>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <div className="rounded-3xl border border-line bg-surface">
              <EmptyState
                icon={<Bookmark />}
                title="Your watchlist is empty"
                description="Save movies you want to watch later and they'll show up here."
                action={<Button variant="secondary">Browse movies</Button>}
              />
            </div>
            <div className="rounded-3xl border border-line bg-surface">
              <ErrorState
                title="Movie data is unavailable"
                description="TMDB couldn't be reached. Try again shortly."
                onRetry={() => toast('Retrying…')}
              />
            </div>
          </div>
        </Section>

        {/* Motion */}
        <Section kicker="Motion" title="Motion patterns">
          <div className="grid items-start gap-12 md:grid-cols-2">
            <div>
              <p className="mb-4 font-mono text-xs text-subtle">TiltCard · hover with a mouse</p>
              <TiltCard className="mx-auto w-64 rounded-2xl">
                <img
                  src={SAMPLE_POSTER}
                  alt="Inception poster"
                  className="aspect-[2/3] w-full rounded-2xl object-cover shadow-panel"
                />
              </TiltCard>
            </div>

            <div className="space-y-10">
              <div>
                <p className="mb-4 font-mono text-xs text-subtle">CountUp · animates on view and on change</p>
                <div className="flex items-end gap-6">
                  <p className="font-display text-display font-semibold">
                    <CountUp value={count} />%
                  </p>
                  <p className="pb-3 text-sm text-muted">recommend</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setCount(Math.floor(Math.random() * 100))}>
                  Change value
                </Button>
              </div>

              <div>
                <p className="mb-4 font-mono text-xs text-subtle">TextReveal · scroll-triggered</p>
                <TextReveal text="Discuss. Recommend. Discover." className="text-title font-semibold" />
              </div>

              <div>
                <p className="mb-4 font-mono text-xs text-subtle">RevealGroup · staggered</p>
                <RevealGroup className="flex flex-wrap gap-2">
                  {genres.slice(0, 6).map((g) => (
                    <RevealItem key={g}>
                      <Badge>{g}</Badge>
                    </RevealItem>
                  ))}
                </RevealGroup>
              </div>
            </div>
          </div>

          <div className="mt-16">
            <p className="mb-4 font-mono text-xs text-subtle">Marquee · hover to pause</p>
            <Marquee duration={30}>
              {genres.map((g) => (
                <span key={g} className="font-display text-display font-semibold text-white/10 transition-colors hover:text-accent">
                  {g}
                </span>
              ))}
            </Marquee>
          </div>

          <div className="mt-16">
            <p className="mb-4 font-mono text-xs text-subtle">Parallax · scroll past it</p>
            <Parallax offset={70} className="h-72 rounded-3xl border border-line sm:h-96">
              <img src={SAMPLE_BACKDROP} alt="" className="size-full object-cover" />
            </Parallax>
          </div>
        </Section>

        <footer className="border-t border-line py-12 text-center text-xs text-subtle">
          This product uses the TMDB API but is not endorsed or certified by TMDB.
        </footer>
      </main>
    </PageTransition>
  )
}
