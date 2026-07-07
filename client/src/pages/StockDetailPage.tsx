import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { FundamentalsCard } from '../components/FundamentalsCard'
import { NewsFeed } from '../components/NewsFeed'
import { PriceHeader } from '../components/PriceHeader'
import { RatingCard } from '../components/RatingCard'
import { StockChart } from '../components/StockChart'
import { TechnicalAnalysisCard } from '../components/TechnicalAnalysisCard'
import { ApiError, api } from '../lib/api'
import { addRecentSearch } from '../lib/storage'
import type { Quote, StockProfile } from '../types/api'

export function StockDetailPage() {
  const { symbol = '' } = useParams<{ symbol: string }>()
  const [profile, setProfile] = useState<StockProfile | null>(null)
  const [quote, setQuote] = useState<Quote | null>(null)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    setProfile(null)
    setQuote(null)
    setNotFound(false)

    Promise.all([api.profile(symbol), api.quote(symbol)])
      .then(([profileData, quoteData]) => {
        setProfile(profileData)
        setQuote(quoteData)
        addRecentSearch({ symbol: profileData.symbol, name: profileData.name, exchange: profileData.exchange })
      })
      .catch((err) => {
        if (err instanceof ApiError && err.status === 404) setNotFound(true)
      })
  }, [symbol])

  if (notFound) {
    return (
      <div className="py-12 text-center text-slate-400">
        <p>Keine Aktie mit dem Symbol „{symbol}“ gefunden.</p>
      </div>
    )
  }

  if (!profile || !quote) {
    return <div className="py-12 text-center text-slate-500">Lade Aktiendaten…</div>
  }

  return (
    <div className="space-y-6">
      <PriceHeader profile={profile} quote={quote} />
      <StockChart symbol={profile.symbol} currency={profile.currency} />
      <RatingCard symbol={profile.symbol} />
      <TechnicalAnalysisCard symbol={profile.symbol} />
      <FundamentalsCard symbol={profile.symbol} currency={profile.currency} />
      <NewsFeed symbol={profile.symbol} />
    </div>
  )
}
