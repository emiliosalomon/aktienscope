import { useParams } from 'react-router-dom'

export function StockDetailPage() {
  const { symbol } = useParams<{ symbol: string }>()

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">{symbol}</h1>
      <p className="text-slate-400">
        Chart, Gesamt-Einstufung, technische Analyse, Fundamentaldaten und News folgen in den
        nächsten Schritten.
      </p>
    </div>
  )
}
