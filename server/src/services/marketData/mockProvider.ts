import { computeRating } from '../../rating.js'
import { generateCandles } from './candles.js'
import { generateFundamentals, getFundamentalRatingInputs } from './fundamentals.js'
import { computeTechnicalIndicators } from './indicators.js'
import { getMarketMovers, getMarketOverview } from './market.js'
import { generateNews } from './news.js'
import { generateQuote } from './quote.js'
import { searchStocks } from './search.js'
import { findStockMeta } from './stockData.js'
import type {
  Candle,
  ChartRange,
  Fundamentals,
  MarketDataProvider,
  MarketIndex,
  MarketMovers,
  NewsFeed,
  Quote,
  Rating,
  SearchResult,
  StockProfile,
  TechnicalAnalysis,
} from './types.js'

/**
 * Demo-Datenquelle: liefert vollständig lokal generierte, aber intern
 * konsistente Mock-Daten – kein Netzwerkzugriff, kein API-Key nötig. Erfüllt
 * dasselbe Interface wie später die echten Provider (Finnhub, Alpha Vantage),
 * sodass Routen unverändert bleiben, wenn die Datenquelle wechselt.
 */
export class MockMarketDataProvider implements MarketDataProvider {
  async search(query: string): Promise<SearchResult[]> {
    return searchStocks(query)
  }

  async getProfile(symbol: string): Promise<StockProfile | null> {
    const meta = findStockMeta(symbol)
    if (!meta) return null
    const { basePrice: _basePrice, volatility: _volatility, dividendPaying: _dividendPaying, ...profile } = meta
    return profile
  }

  async getQuote(symbol: string): Promise<Quote | null> {
    return generateQuote(symbol)
  }

  async getCandles(symbol: string, range: ChartRange): Promise<Candle[]> {
    return generateCandles(symbol, range)
  }

  async getTechnicalAnalysis(symbol: string): Promise<TechnicalAnalysis | null> {
    const meta = findStockMeta(symbol)
    if (!meta) return null

    const daily = generateCandles(symbol, '1J')
    const { indicators } = computeTechnicalIndicators(daily)

    return { symbol, asOf: new Date().toISOString(), indicators }
  }

  async getFundamentals(symbol: string): Promise<Fundamentals | null> {
    return generateFundamentals(symbol)
  }

  async getNews(symbol: string): Promise<NewsFeed | null> {
    return generateNews(symbol)
  }

  async getMarketOverview(): Promise<MarketIndex[]> {
    return getMarketOverview()
  }

  async getMarketMovers(): Promise<MarketMovers> {
    return getMarketMovers()
  }

  async getRating(symbol: string): Promise<Rating | null> {
    const meta = findStockMeta(symbol)
    if (!meta) return null

    const daily = generateCandles(symbol, '1J')
    const technical = computeTechnicalIndicators(daily)
    const fundamentalInputs = getFundamentalRatingInputs(symbol)
    if (!fundamentalInputs) return null

    return computeRating(symbol, {
      technical: {
        rsi: technical.rsi,
        macdHistogram: technical.macdHistogram,
        price: technical.price,
        sma50: technical.sma50,
        sma200: technical.sma200,
        stochasticK: technical.stochasticK,
      },
      fundamental: fundamentalInputs,
    })
  }
}
