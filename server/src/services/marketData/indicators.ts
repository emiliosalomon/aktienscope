import type { Candle, SignalRating, TechnicalIndicatorResult } from './types.js'

/**
 * Echte Indikator-Berechnungen (keine Zufallswerte) auf Basis der generierten
 * Tageskerzen. So bleiben RSI/MACD/SMA/Stochastik intern konsistent mit dem
 * angezeigten Chart – und die Funktionen lassen sich 1:1 weiterverwenden,
 * sobald echte Kursdaten angebunden werden.
 */

function sma(values: number[], period: number, endIndex: number): number | null {
  if (endIndex - period + 1 < 0) return null
  let sum = 0
  for (let i = endIndex - period + 1; i <= endIndex; i++) sum += values[i]
  return sum / period
}

function emaSeries(values: number[], period: number): number[] {
  const k = 2 / (period + 1)
  const result: number[] = []
  let prevEma = values[0]
  for (let i = 0; i < values.length; i++) {
    const value = i === 0 ? values[0] : values[i] * k + prevEma * (1 - k)
    result.push(value)
    prevEma = value
  }
  return result
}

function round2(n: number): number {
  return Math.round(n * 100) / 100
}

function calcRsi(closes: number[], period = 14): number {
  const changes = closes.slice(1).map((c, i) => c - closes[i])
  const recent = changes.slice(-period)
  const gains = recent.filter((c) => c > 0).reduce((a, b) => a + b, 0) / period
  const losses = recent.filter((c) => c < 0).reduce((a, b) => a - b, 0) / period
  if (losses === 0) return 100
  const rs = gains / losses
  return 100 - 100 / (1 + rs)
}

function calcMacd(closes: number[]) {
  const ema12 = emaSeries(closes, 12)
  const ema26 = emaSeries(closes, 26)
  const macdLine = ema12.map((v, i) => v - ema26[i])
  const signalLine = emaSeries(macdLine, 9)
  const histogram = macdLine.map((v, i) => v - signalLine[i])
  const last = closes.length - 1
  return {
    macd: macdLine[last],
    signal: signalLine[last],
    histogram: histogram[last],
    prevHistogram: histogram[last - 1] ?? histogram[last],
  }
}

function calcStochastic(candles: Candle[], period = 14, smoothD = 3) {
  const kValues: number[] = []
  for (let i = period - 1; i < candles.length; i++) {
    const window = candles.slice(i - period + 1, i + 1)
    const highestHigh = Math.max(...window.map((c) => c.high))
    const lowestLow = Math.min(...window.map((c) => c.low))
    const close = candles[i].close
    const k = highestHigh === lowestLow ? 50 : ((close - lowestLow) / (highestHigh - lowestLow)) * 100
    kValues.push(k)
  }
  const dValues = kValues.slice(-smoothD)
  const d = dValues.reduce((a, b) => a + b, 0) / dValues.length
  return { k: kValues[kValues.length - 1], d }
}

function rsiSignal(rsi: number): { signal: SignalRating; text: string } {
  if (rsi >= 70) return { signal: 'verkauf', text: `RSI bei ${round2(rsi)} – überkauft, Korrekturrisiko erhöht.` }
  if (rsi <= 30) return { signal: 'kauf', text: `RSI bei ${round2(rsi)} – überverkauft, mögliche Erholung.` }
  return { signal: 'neutral', text: `RSI bei ${round2(rsi)} – neutraler Bereich, kein Extremsignal.` }
}

function macdSignal(macd: number, signal: number, histogram: number, prevHistogram: number): {
  signal: SignalRating
  text: string
} {
  const crossedUp = prevHistogram <= 0 && histogram > 0
  const crossedDown = prevHistogram >= 0 && histogram < 0
  if (crossedUp) return { signal: 'kauf', text: 'MACD hat die Signallinie gerade von unten gekreuzt – bullisches Signal.' }
  if (crossedDown) return { signal: 'verkauf', text: 'MACD hat die Signallinie gerade von oben gekreuzt – bärisches Signal.' }
  if (macd > signal) return { signal: 'kauf', text: 'MACD notiert über der Signallinie – Aufwärtsmomentum überwiegt.' }
  if (macd < signal) return { signal: 'verkauf', text: 'MACD notiert unter der Signallinie – Abwärtsmomentum überwiegt.' }
  return { signal: 'neutral', text: 'MACD und Signallinie liegen nahe beieinander – kein klares Signal.' }
}

function smaTrendSignal(
  price: number,
  sma50: number,
  sma200: number,
): { signal: SignalRating; text: string } {
  if (price > sma50 && sma50 > sma200) {
    return { signal: 'kauf', text: 'Kurs über SMA 50 über SMA 200 – intakter Aufwärtstrend (Golden-Cross-Umfeld).' }
  }
  if (price < sma50 && sma50 < sma200) {
    return { signal: 'verkauf', text: 'Kurs unter SMA 50 unter SMA 200 – intakter Abwärtstrend (Death-Cross-Umfeld).' }
  }
  return { signal: 'neutral', text: 'Kurs und gleitende Durchschnitte uneinheitlich – kein klarer Trend.' }
}

function stochasticSignal(k: number, d: number): { signal: SignalRating; text: string } {
  if (k >= 80) return { signal: 'verkauf', text: `Stochastik bei ${round2(k)} – überkauft.` }
  if (k <= 20) return { signal: 'kauf', text: `Stochastik bei ${round2(k)} – überverkauft.` }
  if (k > d) return { signal: 'neutral', text: `Stochastik bei ${round2(k)}, %K über %D – leicht positives Momentum.` }
  return { signal: 'neutral', text: `Stochastik bei ${round2(k)}, %K unter %D – leicht negatives Momentum.` }
}

export interface ComputedIndicators {
  indicators: TechnicalIndicatorResult[]
  rsi: number
  macdHistogram: number
  smaTrend: SignalRating
  stochasticK: number
  price: number
  sma50: number
  sma200: number
}

/** `candles` sollte Tageskerzen sein, absteigend chronologisch sortiert (älteste zuerst). */
export function computeTechnicalIndicators(candles: Candle[]): ComputedIndicators {
  const closes = candles.map((c) => c.close)
  const lastIndex = closes.length - 1
  const price = closes[lastIndex]

  const sma50 = sma(closes, 50, lastIndex) ?? price
  const sma200 = sma(closes, 200, lastIndex) ?? price
  const rsi = calcRsi(closes)
  const macd = calcMacd(closes)
  const stochastic = calcStochastic(candles)

  const rsiRes = rsiSignal(rsi)
  const macdRes = macdSignal(macd.macd, macd.signal, macd.histogram, macd.prevHistogram)
  const smaRes = smaTrendSignal(price, sma50, sma200)
  const stochRes = stochasticSignal(stochastic.k, stochastic.d)

  const indicators: TechnicalIndicatorResult[] = [
    { key: 'rsi', label: 'RSI (14)', value: round2(rsi), signal: rsiRes.signal, interpretation: rsiRes.text },
    {
      key: 'macd',
      label: 'MACD (12, 26, 9)',
      value: { macd: round2(macd.macd), signal: round2(macd.signal), histogram: round2(macd.histogram) },
      signal: macdRes.signal,
      interpretation: macdRes.text,
    },
    {
      key: 'sma',
      label: 'SMA 50 / 200',
      value: { sma50: round2(sma50), sma200: round2(sma200), price: round2(price) },
      signal: smaRes.signal,
      interpretation: smaRes.text,
    },
    {
      key: 'stochastic',
      label: 'Stochastik (14, 3)',
      value: { k: round2(stochastic.k), d: round2(stochastic.d) },
      signal: stochRes.signal,
      interpretation: stochRes.text,
    },
  ]

  return {
    indicators,
    rsi,
    macdHistogram: macd.histogram,
    smaTrend: smaRes.signal,
    stochasticK: stochastic.k,
    price,
    sma50,
    sma200,
  }
}
