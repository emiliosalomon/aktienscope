import { useEffect, useState } from 'react'
import { api } from '../lib/api'
import { formatDate, formatRelativeTime } from '../lib/format'
import type { NewsFeed as NewsFeedData } from '../types/api'
import { Card } from './ui/Card'
import { SentimentBadge } from './ui/SentimentBadge'

const EVENT_ICON = { earnings: '📊', dividend: '💰' } as const

export function NewsFeed({ symbol }: { symbol: string }) {
  const [news, setNews] = useState<NewsFeedData | null>(null)

  useEffect(() => {
    setNews(null)
    api.news(symbol).then(setNews).catch(() => setNews(null))
  }, [symbol])

  if (!news) {
    return (
      <Card title="News">
        <p className="text-sm text-slate-500">Lade News…</p>
      </Card>
    )
  }

  return (
    <Card title="News &amp; Termine">
      {news.events.length > 0 && (
        <div className="mb-4 flex flex-wrap gap-3">
          {news.events.map((event) => (
            <div
              key={event.type}
              className="flex items-center gap-2 rounded-lg border border-surface-border bg-surface px-3 py-2 text-sm"
            >
              <span aria-hidden="true">{EVENT_ICON[event.type]}</span>
              <span className="text-slate-300">{event.label}:</span>
              <span className="font-medium text-slate-100">{formatDate(event.date)}</span>
            </div>
          ))}
        </div>
      )}

      <div className="flex flex-col divide-y divide-surface-border">
        {news.items.map((item) => (
          <a
            key={item.id}
            href={item.url}
            className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 hover:bg-surface/60"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-slate-100">{item.headline}</span>
              <SentimentBadge sentiment={item.sentiment} />
            </div>
            <p className="text-xs text-slate-400">{item.summary}</p>
            <div className="text-[11px] text-slate-500">
              {item.source} · {formatRelativeTime(item.publishedAt)}
            </div>
          </a>
        ))}
      </div>
    </Card>
  )
}
