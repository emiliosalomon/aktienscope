import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { formatMarketCap } from '../lib/format'
import type { Fundamentals } from '../types/api'
import { Card } from './ui/Card'

function formatMetricValue(value: number, unit: Fundamentals['metrics'][number]['unit']): string {
  if (unit === '%') return `${value.toFixed(1)}%`
  if (unit === 'x') return `${value.toFixed(1)}x`
  if (unit === 'ratio') return value.toFixed(2)
  return value.toFixed(2)
}

export function FundamentalsCard({ symbol, currency }: { symbol: string; currency: string }) {
  const [fundamentals, setFundamentals] = useState<Fundamentals | null>(null)

  useEffect(() => {
    setFundamentals(null)
    api.fundamentals(symbol).then(setFundamentals).catch(() => setFundamentals(null))
  }, [symbol])

  return (
    <Card title="Fundamentaldaten">
      {!fundamentals ? (
        <p className="text-sm text-slate-500">Lade Fundamentaldaten…</p>
      ) : (
        <div className="space-y-4">
          <div className="rounded-lg bg-surface p-3">
            <div className="text-xs text-slate-400">Marktkapitalisierung</div>
            <div className="text-lg font-semibold text-slate-100">
              {formatMarketCap(fundamentals.marketCap, currency)}
            </div>
            <div className="text-xs text-slate-500">Branche: {fundamentals.industry}</div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs text-slate-500">
                  <th className="pb-2 font-normal">Kennzahl</th>
                  <th className="pb-2 font-normal">Wert</th>
                  <th className="pb-2 font-normal">Branche Ø</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-surface-border">
                {fundamentals.metrics.map((metric) => {
                  const betterIsHigher = metric.key === 'revenueGrowth' || metric.key === 'earningsGrowth' || metric.key === 'dividendYield'
                  const worseIsHigher = metric.key === 'peRatio' || metric.key === 'psRatio' || metric.key === 'debtToEquity'
                  const isAboveAvg = metric.value > metric.industryAverage
                  const goodSignal = betterIsHigher ? isAboveAvg : worseIsHigher ? !isAboveAvg : null

                  return (
                    <tr key={metric.key}>
                      <td className="py-2 text-slate-300">{metric.label}</td>
                      <td
                        className={`py-2 font-medium ${
                          goodSignal === null ? 'text-slate-100' : goodSignal ? 'text-positive' : 'text-negative'
                        }`}
                      >
                        {formatMetricValue(metric.value, metric.unit)}
                      </td>
                      <td className="py-2 text-slate-500">{formatMetricValue(metric.industryAverage, metric.unit)}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Card>
  )
}
