import { useState } from 'react'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { AnimatePresence, motion } from 'motion/react'
import { ArrowUpRight, Globe2, MapPin } from 'lucide-react'
import { getWhereToWatch } from '../../../api/movies'
import { cn } from '../../../lib/cn'
import { countryFlag, countryName, getSavedCountry, PREFERRED_COUNTRIES, saveCountry } from '../../../lib/countries'
import { logoUrl } from '../../../lib/images'
import { ease } from '../../../theme/motion'
import type { Provider, WhereToWatch as WhereToWatchData } from '../../../types/api'
import { ErrorState, Skeleton } from '../../ui'
import { SectionHeading } from './SectionHeading'

const GROUPS = [
  { key: 'stream', label: 'Stream', note: 'Included with a subscription' },
  { key: 'free', label: 'Free', note: 'Free, sometimes with ads' },
  { key: 'rent', label: 'Rent', note: 'Pay once, watch for a while' },
  { key: 'buy', label: 'Buy', note: 'Yours to keep' },
] as const

/** Official places to watch in the chosen country, from JustWatch via TMDB. */
export function WhereToWatch({ routeId }: { routeId: string }) {
  const [country, setCountry] = useState(getSavedCountry)
  const { data, isPending, isError, isPlaceholderData, refetch } = useQuery({
    queryKey: ['movie', routeId, 'watch', country],
    queryFn: () => getWhereToWatch(routeId, country),
    placeholderData: keepPreviousData,
    staleTime: 30 * 60_000,
  })

  const choose = (code: string) => {
    setCountry(code)
    saveCountry(code)
  }

  return (
    <section>
      <SectionHeading
        eyebrow="Where to watch"
        title="Watch it legally"
        aside={<CountryPicker value={country} onChange={choose} options={data?.availableIn} />}
      />

      <div className={cn('glass relative overflow-hidden rounded-3xl p-6 transition-opacity duration-300 sm:p-8', isPlaceholderData && 'opacity-60')}>
        <div className="pointer-events-none absolute -right-20 -top-20 size-72 rounded-full bg-[rgb(var(--tint)/0.12)] blur-3xl" />
        {isPending ? (
          <ProvidersSkeleton />
        ) : isError ? (
          <ErrorState title="Couldn’t load streaming options" description="The availability service didn’t answer." onRetry={() => void refetch()} />
        ) : (
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={data.country}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.45, ease: ease.cinematic }}
            >
              {data.available ? <Providers data={data} /> : <NotListed data={data} onPick={choose} />}
            </motion.div>
          </AnimatePresence>
        )}

        <p className="relative mt-8 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-line pt-5 text-xs text-subtle">
          <span>
            Availability data from <span className="font-medium text-muted">JustWatch</span>.
          </span>
          <span>We only link to official services — we never host films.</span>
        </p>
      </div>
    </section>
  )
}

function CountryPicker({ value, onChange, options }: { value: string; onChange: (code: string) => void; options?: string[] }) {
  // Preferred countries first, then everything the film is offered in, alphabetically.
  const rest = (options ?? []).filter((c) => !PREFERRED_COUNTRIES.includes(c)).sort((a, b) => countryName(a).localeCompare(countryName(b)))
  const all = [...new Set([value, ...PREFERRED_COUNTRIES, ...rest])]
  return (
    <label className="glass relative inline-flex h-11 items-center gap-2 rounded-full pl-4 pr-10 text-sm transition-colors hover:border-line-strong">
      <MapPin className="size-4 text-accent" />
      <span className="sr-only">Country</span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="cursor-pointer appearance-none bg-transparent pr-1 font-medium text-fg outline-none [&>option]:bg-surface-2"
      >
        {all.map((c) => (
          <option key={c} value={c}>
            {countryFlag(c)} {countryName(c)}
          </option>
        ))}
      </select>
      <span aria-hidden className="pointer-events-none absolute right-4 text-subtle">
        ▾
      </span>
    </label>
  )
}

function Providers({ data }: { data: WhereToWatchData }) {
  const groups = GROUPS.filter((g) => data[g.key].length > 0)
  return (
    <div className="relative grid gap-8 md:grid-cols-2">
      {groups.map((g, gi) => (
        <div key={g.key}>
          <div className="mb-4 flex items-baseline justify-between gap-3">
            <h3 className="font-display text-lg font-semibold">{g.label}</h3>
            <span className="text-xs text-subtle">{g.note}</span>
          </div>
          <ul className="flex flex-wrap gap-3">
            {data[g.key].map((p, i) => (
              <motion.li
                key={p.name}
                initial={{ opacity: 0, scale: 0.8, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.6, delay: gi * 0.1 + i * 0.04, ease: ease.cinematic }}
              >
                <ProviderTile provider={p} href={data.link} />
              </motion.li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  )
}

function ProviderTile({ provider, href }: { provider: Provider; href: string | null }) {
  const logo = logoUrl(provider.logoPath)
  const body = (
    <>
      <span className="relative grid size-14 place-items-center overflow-hidden rounded-2xl border border-white/10 bg-surface-3 shadow-panel transition duration-500 ease-[var(--ease-cinematic)] group-hover:-translate-y-1 group-hover:shadow-glow">
        {logo ? (
          <img src={logo} alt="" loading="lazy" className="size-full object-cover" />
        ) : (
          <span className="text-lg font-semibold text-muted">{provider.name[0]}</span>
        )}
      </span>
      <span className="sr-only">{provider.name}</span>
    </>
  )
  return href ? (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={`${provider.name} — opens in a new tab`}
      className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      {body}
    </a>
  ) : (
    <span title={provider.name} className="group block">
      {body}
    </span>
  )
}

function NotListed({ data, onPick }: { data: WhereToWatchData; onPick: (code: string) => void }) {
  const suggestions = [
    ...PREFERRED_COUNTRIES.filter((c) => data.availableIn.includes(c)),
    ...data.availableIn.filter((c) => !PREFERRED_COUNTRIES.includes(c)),
  ].slice(0, 8)

  return (
    <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
      <span className="grid size-14 shrink-0 place-items-center rounded-2xl border border-line bg-white/5 text-2xl">{countryFlag(data.country)}</span>
      <div className="min-w-0">
        <h3 className="font-display text-xl font-semibold">Not listed in {countryName(data.country)} yet</h3>
        {data.availableIn.length > 0 ? (
          <>
            <p className="mt-2 text-sm text-muted">
              It’s offered officially in <span className="text-fg">{data.availableIn.length}</span>{' '}
              {data.availableIn.length === 1 ? 'country' : 'countries'}. Peek at one:
            </p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {suggestions.map((c) => (
                <li key={c}>
                  <button
                    type="button"
                    onClick={() => onPick(c)}
                    className="glass inline-flex h-9 items-center gap-2 rounded-full px-3.5 text-sm transition-colors hover:border-accent/40 hover:text-accent"
                  >
                    <span>{countryFlag(c)}</span>
                    {countryName(c)}
                  </button>
                </li>
              ))}
            </ul>
          </>
        ) : (
          <p className="mt-2 flex items-center gap-2 text-sm text-muted">
            <Globe2 className="size-4" /> No official streaming, rental or purchase options are listed anywhere right now.
          </p>
        )}
        {data.link && (
          <a
            href={data.link}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-accent underline-offset-4 hover:underline"
          >
            See all options on TMDB <ArrowUpRight className="size-4" />
          </a>
        )}
      </div>
    </div>
  )
}

function ProvidersSkeleton() {
  return (
    <div className="grid gap-8 md:grid-cols-2">
      {[0, 1].map((g) => (
        <div key={g} className="space-y-4">
          <Skeleton className="h-5 w-24" />
          <div className="flex gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="size-14 rounded-2xl" />
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}
