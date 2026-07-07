import { Link } from 'react-router-dom'
import { useWatchlist } from '../hooks/useWatchlist'
import { Card } from './ui/Card'

export function WatchlistCard() {
  const { watchlist, toggle } = useWatchlist()

  return (
    <Card title="Watchlist">
      {watchlist.length === 0 ? (
        <p className="text-sm text-slate-500">
          Noch leer. Füge Aktien über den Stern auf der Detailseite hinzu.
        </p>
      ) : (
        <div className="flex flex-col divide-y divide-surface-border">
          {watchlist.map((stock) => (
            <div key={stock.symbol} className="flex items-center justify-between py-2">
              <Link to={`/stock/${stock.symbol}`} className="text-sm hover:underline">
                <span className="font-semibold text-slate-100">{stock.symbol}</span>
                <span className="ml-2 text-slate-400">{stock.name}</span>
              </Link>
              <button
                type="button"
                onClick={() => toggle(stock)}
                aria-label={`${stock.symbol} von Watchlist entfernen`}
                className="text-slate-500 hover:text-negative"
              >
                ✕
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
