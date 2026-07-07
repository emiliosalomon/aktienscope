import { useWatchlist } from '../hooks/useWatchlist'
import { formatCurrency, formatDateTime } from '../lib/format'
import type { Quote, StockProfile } from '../types/api'
import { PriceChange } from './ui/PriceChange'

export function PriceHeader({ profile, quote }: { profile: StockProfile; quote: Quote }) {
  const { isWatched, toggle } = useWatchlist()
  const watched = isWatched(profile.symbol)

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl font-semibold text-slate-100">{profile.symbol}</h1>
          <button
            type="button"
            onClick={() => toggle({ symbol: profile.symbol, name: profile.name, exchange: profile.exchange })}
            aria-label={watched ? 'Von Watchlist entfernen' : 'Zur Watchlist hinzufügen'}
            className={`text-xl ${watched ? 'text-amber-400' : 'text-slate-600 hover:text-amber-400'}`}
          >
            {watched ? '★' : '☆'}
          </button>
          <span className="rounded-md bg-surface-elevated px-2 py-0.5 text-xs text-slate-400">
            {profile.exchange}
          </span>
        </div>
        <p className="text-sm text-slate-400">{profile.name}</p>
      </div>

      <div className="text-right">
        <div className="text-3xl font-semibold text-slate-100">
          {formatCurrency(quote.price, quote.currency)}
        </div>
        <PriceChange change={quote.change} changePercent={quote.changePercent} size="lg" />
        <div className="mt-1 text-xs text-slate-500">Stand: {formatDateTime(quote.updatedAt)}</div>
      </div>
    </div>
  )
}
