import { createSeededRng, randomGaussian } from './prng.js'
import { findStockMeta } from './stockData.js'
import type { Candle, ChartRange } from './types.js'

interface RangeConfig {
  points: number
  stepSec: number
}

/**
 * Anzahl Kerzen + Abstand je Zeitraum. 1D/1W nutzen Intraday-Granularität,
 * 1M/6M/1J Tageskerzen, 5J/Max Wochenkerzen – ein guter Kompromiss zwischen
 * Detailgrad und Payload-Größe.
 */
const RANGE_CONFIG: Record<ChartRange, RangeConfig> = {
  '1D': { points: 78, stepSec: 5 * 60 },
  '1W': { points: 65, stepSec: 30 * 60 },
  '1M': { points: 22, stepSec: 24 * 60 * 60 },
  '6M': { points: 130, stepSec: 24 * 60 * 60 },
  '1J': { points: 252, stepSec: 24 * 60 * 60 },
  '5J': { points: 260, stepSec: 7 * 24 * 60 * 60 },
  MAX: { points: 520, stepSec: 7 * 24 * 60 * 60 },
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

/**
 * Generiert eine Schlusskurs-Reihe rückwärts ausgehend vom aktuellen
 * Ankerkurs (`anchorPrice`), damit jede Zeitreihe – unabhängig vom
 * angefragten Zeitraum – konsistent auf demselben aktuellen Kurs endet.
 */
function buildAnchoredCloses(
  seed: string,
  points: number,
  anchorPrice: number,
  volatility: number,
): number[] {
  const rng = createSeededRng(seed)
  const closes = new Array<number>(points)
  closes[points - 1] = anchorPrice

  const drift = 0.00015 // leichte strukturelle Aufwärtsdrift über die Historie

  for (let i = points - 2; i >= 0; i--) {
    const pctReturn = randomGaussian(rng) * volatility + drift
    const prevClose = closes[i + 1] / (1 + pctReturn)
    closes[i] = Math.max(prevClose, anchorPrice * 0.1)
  }

  return closes
}

function volumeBaseFor(symbol: string): number {
  const rng = createSeededRng(`${symbol}-volume-base`)
  return Math.round(3_000_000 + rng() * 25_000_000)
}

function closesToCandles(
  symbol: string,
  range: ChartRange,
  closes: number[],
  stepSec: number,
  endTimeSec: number,
): Candle[] {
  const rng = createSeededRng(`${symbol}-${range}-ohlc`)
  const volumeBase = volumeBaseFor(symbol)
  const startTimeSec = endTimeSec - (closes.length - 1) * stepSec

  return closes.map((close, i) => {
    const prevClose = i === 0 ? close / (1 + randomGaussian(rng) * 0.004) : closes[i - 1]
    const open = prevClose
    const spread = Math.max(Math.abs(close - open), close * 0.003)
    const wick = Math.abs(randomGaussian(rng)) * spread * 0.6
    const high = Math.max(open, close) + wick
    const low = Math.min(open, close) - wick
    const volume = Math.round(volumeBase * (0.5 + rng() * 1.1))

    return {
      time: startTimeSec + i * stepSec,
      open: round2(open),
      high: round2(high),
      low: round2(Math.max(low, 0.01)),
      close: round2(close),
      volume,
    }
  })
}

export function generateCandles(symbol: string, range: ChartRange): Candle[] {
  const meta = findStockMeta(symbol)
  if (!meta) return []

  const config = RANGE_CONFIG[range]
  const nowSec = Math.floor(Date.now() / 1000)
  // Auf das Zeitraster einrasten, damit der Seed über den Tag stabil bleibt.
  const endTimeSec = nowSec - (nowSec % config.stepSec)

  const closes = buildAnchoredCloses(
    `${symbol}-${range}-close`,
    config.points,
    meta.basePrice,
    meta.volatility,
  )

  return closesToCandles(symbol, range, closes, config.stepSec, endTimeSec)
}
