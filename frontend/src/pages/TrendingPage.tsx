import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import type { TrendingWindow } from '../api/trending'
import { PageHeader } from '../components/layout/PageHeader'
import { HereChart } from '../components/trending/HereChart'
import { WorldwideGrid } from '../components/trending/WorldwideGrid'
import { Segmented } from '../components/ui'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { ease } from '../theme/motion'

type Tab = 'here' | 'worldwide'
type Days = '7' | '30'

const TABS: { value: Tab; label: string }[] = [
  { value: 'here', label: 'In our community' },
  { value: 'worldwide', label: 'Worldwide' },
]
const WINDOWS: { value: TrendingWindow; label: string }[] = [
  { value: 'day', label: 'Today' },
  { value: 'week', label: 'This week' },
]
const DAYS: { value: Days; label: string }[] = [
  { value: '7', label: '7 days' },
  { value: '30', label: '30 days' },
]

/** /trending?tab=here|worldwide&window=day|week&days=7|30 */
export default function TrendingPage() {
  const [params, setParams] = useSearchParams()
  const tab: Tab = params.get('tab') === 'worldwide' ? 'worldwide' : 'here'
  const span: TrendingWindow = params.get('window') === 'day' ? 'day' : 'week'
  const days: Days = params.get('days') === '30' ? '30' : '7'
  useDocumentTitle(tab === 'here' ? 'Trending in the community' : 'Trending worldwide')

  const set = (patch: Record<string, string>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) next.set(k, v)
    setParams(next, { replace: true })
  }

  return (
    <div className="pb-32">
      <PageHeader
        eyebrow="Trending"
        title={tab === 'here' ? 'What our community is into' : 'What the world is watching'}
        intro={
          tab === 'here'
            ? 'A live chart of what members recommended, watched, saved and talked about. Every action moves a film.'
            : 'The films everyone is watching right now, from TMDB.'
        }
        glow={tab === 'here' ? 'accent' : 'cool'}
      >
        <Segmented value={tab} onChange={(v) => set({ tab: v })} options={TABS} label="Chart" layoutId="trending-tab" />
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={tab} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 8 }} transition={{ duration: 0.25 }}>
            {tab === 'here' ? (
              <Segmented value={days} onChange={(v) => set({ days: v })} options={DAYS} label="Period" layoutId="trending-days" />
            ) : (
              <Segmented value={span} onChange={(v) => set({ window: v })} options={WINDOWS} label="Time window" layoutId="trending-span" />
            )}
          </motion.div>
        </AnimatePresence>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={tab === 'here' ? `here-${days}` : `world-${span}`}
            initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
            transition={{ duration: 0.5, ease: ease.cinematic }}
          >
            {tab === 'here' ? (
              <HereChart days={Number(days)} onWiden={days === '7' ? () => set({ days: '30' }) : undefined} />
            ) : (
              <WorldwideGrid span={span} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  )
}
