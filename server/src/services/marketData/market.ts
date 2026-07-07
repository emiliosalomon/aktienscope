import { createSeededRng, randomGaussian, todaySeed } from './prng.js'
import { generateQuote } from './quote.js'
import { DEMO_STOCKS } from './stockData.js'
import type { MarketIndex, MarketMovers, MoverQuote } from './types.js'

interface IndexMeta {
  symbol: string
  name: string
  basePrice: number
  volatility: number
}

const INDICES: IndexMeta[] = [
  { symbol: '^GSPC', name: 'S&P 500', basePrice: 6280, volatility: 0.009 },
  { symbol: '^IXIC', name: 'Nasdaq Composite', basePrice: 20650, volatility: 0.012 },
  { symbol: '^DJI', name: 'Dow Jones', basePrice: 43900, volatility: 0.008 },
  { symbol: '^GDAXI', name: 'DAX', basePrice: 24300, volatility: 0.01 },
]

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

export function getMarketOverview(): MarketIndex[] {
  return INDICES.map((index) => {
    const rng = createSeededRng(`${index.symbol}-daily-${todaySeed()}`)
    const changePercent = randomGaussian(rng) * index.volatility * 100
    const price = index.basePrice * (1 + changePercent / 100)
    const change = price - index.basePrice

    return {
      symbol: index.symbol,
      name: index.name,
      price: round2(price),
      change: round2(change),
      changePercent: round2(changePercent),
    }
  })
}

export function getMarketMovers(): MarketMovers {
  const quotes: MoverQuote[] = DEMO_STOCKS.map((meta) => {
    const quote = generateQuote(meta.symbol)!
    return { ...quote, name: meta.name }
  })

  const sorted = [...quotes].sort((a, b) => b.changePercent - a.changePercent)

  return {
    gainers: sorted.slice(0, 4),
    losers: sorted.slice(-4).reverse(),
  }
}
