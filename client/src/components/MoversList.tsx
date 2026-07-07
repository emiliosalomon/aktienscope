import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../lib/api'
import { formatPercent } from '../lib/format'
import type { MarketMovers, MoverQuote } from '../types/api'
import { Card } from './ui/Card'

function MoverRow({ quote }: { quote: MoverQuote }) {
  const positive = quote.changePercent >= 0
  return (
    <Link
      to={`/stock/${quote.symbol}`}
      className="flex items-center justify-between rounded-lg px-2 py-2 hover:bg-surface"
    >
      <span>
        <span className="font-semibold text-slate-100">{quote.symbol}</span>
        <span className="ml-2 text-sm text-slate-400">{quote.name}</span>
      </span>
      <span className={`text-sm font-medium ${positive ? 'text-positive' : 'text-negative'}`}>
        {formatPercent(quote.changePercent)}
      </span>
    </Link>
  )
}

export function MoversList() {
  const [movers, setMovers] = useState<MarketMovers | null>(null)

  useEffect(() => {
    api
      .marketMovers()
      .then(setMovers)
      .catch(() => setMovers({ gainers: [], losers: [] }))
  }, [])

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <Card title="Top-Gewinner">
        {!movers ? (
          <p className="text-sm text-slate-500">Lade…</p>
        ) : (
          <div className="flex flex-col divide-y divide-surface-border">
            {movers.gainers.map((q) => (
              <MoverRow key={q.symbol} quote={q} />
            ))}
          </div>
        )}
      </Card>
      <Card title="Top-Verlierer">
        {!movers ? (
          <p className="text-sm text-slate-500">Lade…</p>
        ) : (
          <div className="flex flex-col divide-y divide-surface-border">
            {movers.losers.map((q) => (
              <MoverRow key={q.symbol} quote={q} />
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
