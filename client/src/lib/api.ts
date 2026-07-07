import type {
  Candle,
  ChartRange,
  Fundamentals,
  MarketIndex,
  MarketMovers,
  NewsFeed,
  Quote,
  Rating,
  SearchResult,
  StockProfile,
  TechnicalAnalysis,
} from '../types/api'

class ApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function request<T>(path: string): Promise<T> {
  const res = await fetch(`/api${path}`)
  if (!res.ok) {
    const body = await res.json().catch(() => null)
    throw new ApiError(body?.error ?? `Anfrage fehlgeschlagen (${res.status})`, res.status)
  }
  return res.json() as Promise<T>
}

export const api = {
  search: (query: string) => request<SearchResult[]>(`/search?q=${encodeURIComponent(query)}`),
  marketOverview: () => request<MarketIndex[]>('/market/overview'),
  marketMovers: () => request<MarketMovers>('/market/movers'),
  profile: (symbol: string) => request<StockProfile>(`/stocks/${symbol}/profile`),
  quote: (symbol: string) => request<Quote>(`/stocks/${symbol}/quote`),
  candles: (symbol: string, range: ChartRange) =>
    request<Candle[]>(`/stocks/${symbol}/candles?range=${range}`),
  technical: (symbol: string) => request<TechnicalAnalysis>(`/stocks/${symbol}/technical`),
  fundamentals: (symbol: string) => request<Fundamentals>(`/stocks/${symbol}/fundamentals`),
  rating: (symbol: string) => request<Rating>(`/stocks/${symbol}/rating`),
  news: (symbol: string) => request<NewsFeed>(`/stocks/${symbol}/news`),
}

export { ApiError }
