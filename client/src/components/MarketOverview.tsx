import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { formatPercent } from '../lib/format'
import type { MarketIndex } from '../types/api'
import { Card } from './ui/Card'

export function MarketOverview() {
  const [indices, setIndices] = useState<MarketIndex[] | null>(null)

  useEffect(() => {
    api.marketOverview().then(setIndices).catch(() => setIndices([]))
  }, [])

  return (
    <Card title="Marktüberblick">
      {!indices ? (
        <p className="text-sm text-slate-500">Lade Indizes…</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {indices.map((index) => {
            const positive = index.change >= 0
            return (
              <div key={index.symbol} className="rounded-lg bg-surface p-3">
                <div className="text-xs text-slate-400">{index.name}</div>
                <div className="mt-1 text-lg font-semibold text-slate-100">
                  {index.price.toLocaleString('de-DE', { maximumFractionDigits: 2 })}
                </div>
                <div className={`text-sm font-medium ${positive ? 'text-positive' : 'text-negative'}`}>
                  {formatPercent(index.changePercent)}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </Card>
  )
}
