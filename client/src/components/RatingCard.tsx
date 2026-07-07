import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import type { Rating } from '../types/api'
import { Card } from './ui/Card'
import { SignalBadge } from './ui/SignalBadge'

function scoreColor(score: number): string {
  if (score < 20) return '#ef4444'
  if (score < 40) return '#f87171'
  if (score < 60) return '#94a3b8'
  if (score < 80) return '#4ade80'
  return '#22c55e'
}

const CATEGORY_LABEL = { technical: 'Technisch', fundamental: 'Fundamental' } as const

export function RatingCard({ symbol }: { symbol: string }) {
  const [rating, setRating] = useState<Rating | null>(null)

  useEffect(() => {
    setRating(null)
    api.rating(symbol).then(setRating).catch(() => setRating(null))
  }, [symbol])

  if (!rating) {
    return (
      <Card title="Gesamt-Einstufung">
        <p className="text-sm text-slate-500">Lade Einstufung…</p>
      </Card>
    )
  }

  return (
    <Card title="Gesamt-Einstufung">
      <div className="flex flex-col items-center gap-3 sm:flex-row sm:items-start sm:gap-6">
        <div className="flex flex-col items-center">
          <div
            className="flex h-24 w-24 items-center justify-center rounded-full border-4 text-2xl font-bold"
            style={{ borderColor: scoreColor(rating.score), color: scoreColor(rating.score) }}
          >
            {Math.round(rating.score)}
          </div>
          <div className="mt-2">
            <SignalBadge signal={rating.label} />
          </div>
        </div>

        <div className="w-full flex-1">
          <div className="mb-1 h-2.5 w-full overflow-hidden rounded-full bg-surface">
            <div
              className="h-full rounded-full"
              style={{ width: `${rating.score}%`, backgroundColor: scoreColor(rating.score) }}
            />
          </div>
          <div className="mb-4 flex justify-between text-[11px] text-slate-500">
            <span>Starker Verkauf</span>
            <span>Neutral</span>
            <span>Starker Kauf</span>
          </div>

          <ul className="space-y-2">
            {rating.factors.map((factor) => (
              <li key={factor.key} className="flex items-center gap-3 text-sm">
                <span className="w-44 shrink-0 truncate text-slate-300" title={factor.detail}>
                  {factor.label}
                </span>
                <span className="w-24 shrink-0 text-xs text-slate-500">
                  {CATEGORY_LABEL[factor.category]} · {Math.round(factor.weight * 100)}%
                </span>
                <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface">
                  <span
                    className="block h-full rounded-full"
                    style={{ width: `${factor.score}%`, backgroundColor: scoreColor(factor.score) }}
                  />
                </span>
                <span className="w-10 shrink-0 text-right text-xs text-slate-400">
                  {Math.round(factor.score)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Card>
  )
}
