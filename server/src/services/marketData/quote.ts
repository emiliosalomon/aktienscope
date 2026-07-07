import { generateCandles } from './candles.js'
import { findStockMeta } from './stockData.js'
import type { Quote } from './types.js'

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Leitet die aktuelle Notierung aus der Tageskerzen-Reihe (Range "1J") ab,
 * statt eigene Zufallswerte zu ziehen. So stimmen Quote, Chart und technische
 * Indikatoren immer überein.
 */
export function generateQuote(symbol: string): Quote | null {
  const meta = findStockMeta(symbol)
  if (!meta) return null

  const daily = generateCandles(symbol, '1J')
  const last = daily[daily.length - 1]
  const previous = daily[daily.length - 2] ?? last

  const change = last.close - previous.close
  const changePercent = previous.close > 0 ? (change / previous.close) * 100 : 0

  return {
    symbol,
    price: last.close,
    change: round2(change),
    changePercent: round2(changePercent),
    previousClose: previous.close,
    open: last.open,
    dayHigh: last.high,
    dayLow: last.low,
    volume: last.volume,
    currency: meta.currency,
    updatedAt: new Date().toISOString(),
  }
}
