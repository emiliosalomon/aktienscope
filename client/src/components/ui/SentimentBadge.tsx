import type { NewsSentiment } from '../../types/api'

const SENTIMENT_CLASSES: Record<NewsSentiment, string> = {
  positiv: 'bg-positive/10 text-positive-muted border-positive/20',
  neutral: 'bg-neutral/15 text-slate-300 border-neutral/25',
  negativ: 'bg-negative/10 text-negative-muted border-negative/20',
}

export function SentimentBadge({ sentiment }: { sentiment: NewsSentiment }) {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium capitalize whitespace-nowrap ${SENTIMENT_CLASSES[sentiment]}`}
    >
      {sentiment}
    </span>
  )
}
