import type { SignalRating } from '../../types/api'

const SIGNAL_LABEL: Record<SignalRating, string> = {
  starker_verkauf: 'Starker Verkauf',
  verkauf: 'Verkauf',
  neutral: 'Neutral',
  kauf: 'Kauf',
  starker_kauf: 'Starker Kauf',
}

const SIGNAL_CLASSES: Record<SignalRating, string> = {
  starker_verkauf: 'bg-negative/15 text-negative border-negative/30',
  verkauf: 'bg-negative/10 text-negative-muted border-negative/20',
  neutral: 'bg-neutral/15 text-slate-300 border-neutral/25',
  kauf: 'bg-positive/10 text-positive-muted border-positive/20',
  starker_kauf: 'bg-positive/15 text-positive border-positive/30',
}

export function SignalBadge({ signal }: { signal: SignalRating }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${SIGNAL_CLASSES[signal]}`}
    >
      {SIGNAL_LABEL[signal]}
    </span>
  )
}
