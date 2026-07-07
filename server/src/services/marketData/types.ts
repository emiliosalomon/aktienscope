/**
 * Provider-Interface für Marktdaten. Jede konkrete Datenquelle (Mock, Finnhub,
 * Alpha Vantage, ...) implementiert dieses Interface, damit Routen die
 * Datenquelle nie direkt kennen und sie später austauschbar bleibt.
 */

export type StockExchange = 'NASDAQ' | 'NYSE' | 'XETRA'

export interface StockProfile {
  symbol: string
  name: string
  exchange: StockExchange
  currency: string
  sector: string
  industry: string
  description: string
}

export interface SearchResult {
  symbol: string
  name: string
  exchange: StockExchange
}

export interface Quote {
  symbol: string
  price: number
  change: number
  changePercent: number
  previousClose: number
  open: number
  dayHigh: number
  dayLow: number
  volume: number
  currency: string
  updatedAt: string
}

export type ChartRange = '1D' | '1W' | '1M' | '6M' | '1J' | '5J' | 'MAX'

export interface Candle {
  time: number // Unix-Timestamp in Sekunden (lightweight-charts erwartet Sekunden)
  open: number
  high: number
  low: number
  close: number
  volume: number
}

export type SignalRating =
  | 'starker_verkauf'
  | 'verkauf'
  | 'neutral'
  | 'kauf'
  | 'starker_kauf'

export interface TechnicalIndicatorResult {
  key: string
  label: string
  value: number | Record<string, number>
  signal: SignalRating
  interpretation: string
}

export interface TechnicalAnalysis {
  symbol: string
  asOf: string
  indicators: TechnicalIndicatorResult[]
}

export interface FundamentalMetric {
  key: string
  label: string
  value: number
  unit: '%' | 'x' | 'currency' | 'ratio'
  industryAverage: number
}

export interface Fundamentals {
  symbol: string
  industry: string
  marketCap: number
  metrics: FundamentalMetric[]
}

export interface RatingFactor {
  key: string
  label: string
  category: 'technical' | 'fundamental'
  score: number // 0-100, 50 = neutral
  weight: number // effektives Gewicht am Gesamtscore (0-1)
  contribution: number // score-Beitrag zum Gesamtscore in Punkten
  detail: string
}

export interface Rating {
  symbol: string
  score: number // 0-100
  label: SignalRating
  factors: RatingFactor[]
}

export type NewsSentiment = 'positiv' | 'neutral' | 'negativ'

export interface NewsItem {
  id: string
  headline: string
  source: string
  url: string
  publishedAt: string
  sentiment: NewsSentiment
  summary: string
}

export interface UpcomingEvent {
  type: 'earnings' | 'dividend'
  label: string
  date: string
}

export interface NewsFeed {
  symbol: string
  items: NewsItem[]
  events: UpcomingEvent[]
}

export interface MarketIndex {
  symbol: string
  name: string
  price: number
  change: number
  changePercent: number
}

export interface MoverQuote extends Quote {
  name: string
}

export interface MarketMovers {
  gainers: MoverQuote[]
  losers: MoverQuote[]
}

export interface MarketDataProvider {
  search(query: string): Promise<SearchResult[]>
  getProfile(symbol: string): Promise<StockProfile | null>
  getQuote(symbol: string): Promise<Quote | null>
  getCandles(symbol: string, range: ChartRange): Promise<Candle[]>
  getTechnicalAnalysis(symbol: string): Promise<TechnicalAnalysis | null>
  getFundamentals(symbol: string): Promise<Fundamentals | null>
  getRating(symbol: string): Promise<Rating | null>
  getNews(symbol: string): Promise<NewsFeed | null>
  getMarketOverview(): Promise<MarketIndex[]>
  getMarketMovers(): Promise<MarketMovers>
}
