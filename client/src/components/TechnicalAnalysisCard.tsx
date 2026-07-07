import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { TechnicalAnalysis } from '../types/api'
import { Card } from './ui/Card'
import { SignalBadge } from './ui/SignalBadge'

function formatValue(value: number | Record<string, number>): string {
  if (typeof value === 'number') return value.toFixed(2)
  return Object.entries(value)
    .map(([k, v]) => `${k}: ${v.toFixed(2)}`)
    .join(' · ')
}

export function TechnicalAnalysisCard({ symbol }: { symbol: string }) {
  const [technical, setTechnical] = useState<TechnicalAnalysis | null>(null)

  useEffect(() => {
    setTechnical(null)
    api.technical(symbol).then(setTechnical).catch(() => setTechnical(null))
  }, [symbol])

  return (
    <Card title="Technische Analyse">
      {!technical ? (
        <p className="text-sm text-slate-500">Lade Indikatoren…</p>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {technical.indicators.map((indicator) => (
            <div key={indicator.key} className="rounded-lg bg-surface p-3">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="text-sm font-medium text-slate-200">{indicator.label}</span>
                <SignalBadge signal={indicator.signal} />
              </div>
              <div className="mb-1 font-mono text-sm text-slate-400">{formatValue(indicator.value)}</div>
              <p className="text-xs text-slate-400">{indicator.interpretation}</p>
            </div>
          ))}
        </div>
      )}
    </Card>
  )
}
