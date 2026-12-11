import { Spinner } from '../ui'

export function FullPageLoader({ label = 'Loading' }: { label?: string }) {
  return (
    <div className="grid min-h-[60dvh] place-items-center text-accent">
      <Spinner className="size-8" label={label} />
    </div>
  )
}
