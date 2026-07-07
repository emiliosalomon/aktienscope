import { formatPercent } from '../../lib/format'

interface PriceChangeProps {
  change: number
  changePercent: number
  size?: 'sm' | 'lg'
}

export function PriceChange({ change, changePercent, size = 'sm' }: PriceChangeProps) {
  const positive = change >= 0
  const colorClass = positive ? 'text-positive' : 'text-negative'
  const textSize = size === 'lg' ? 'text-lg' : 'text-sm'
  const arrow = positive ? '▲' : '▼'

  return (
    <span className={`inline-flex items-center gap-1 font-medium ${colorClass} ${textSize}`}>
      <span aria-hidden="true">{arrow}</span>
      {formatPercent(changePercent)}
      <span className="text-slate-500">({positive ? '+' : ''}{change.toFixed(2)})</span>
    </span>
  )
}
