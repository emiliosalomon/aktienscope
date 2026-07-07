import type { Rating, RatingFactor, SignalRating } from './services/marketData/types.js'

/**
 * Gesamt-Einstufung: aggregiert technische + fundamentale Signale zu einem
 * Score von 0 (starker Verkauf) bis 100 (starker Kauf).
 *
 * Diese Datei ist bewusst die einzige Stelle, an der die Gewichtung der
 * einzelnen Faktoren definiert ist – wer die Einstufung nachjustieren will,
 * muss nur hier etwas ändern.
 *
 * Aufbau: technische und fundamentale Signale fließen je zur Hälfte ein.
 * Innerhalb der beiden Gruppen sind die Faktoren wiederum gewichtet
 * (Summe je Gruppe = 1.0). `effectiveWeight` (unten berechnet) ist das
 * tatsächliche Gewicht am Gesamtscore, z. B. rsi: 0.5 * 0.25 = 0.125.
 */
export const RATING_WEIGHTS = {
  technical: {
    groupWeight: 0.5,
    rsi: 0.2,
    macd: 0.25,
    smaTrend: 0.35, // Trendfolge wird am stärksten gewichtet
    stochastic: 0.2,
  },
  fundamental: {
    groupWeight: 0.5,
    valuation: 0.35, // KGV/KUV im Branchenvergleich
    growth: 0.3, // Umsatz-/Gewinnwachstum
    debt: 0.2, // Verschuldungsgrad
    dividend: 0.15,
  },
} as const

function clamp(value: number, min = 0, max = 100): number {
  return Math.min(max, Math.max(min, value))
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

// ---- Technische Subscores (0-100, 50 = neutral) ---------------------------

function scoreRsi(rsi: number): number {
  // Kontrarisches Signal: niedriger RSI (überverkauft) => bullisch => hoher Score.
  return clamp(100 - rsi)
}

function scoreMacd(histogram: number, price: number): number {
  const histogramPct = price > 0 ? histogram / price : 0
  return clamp(50 + histogramPct * 2500)
}

function scoreSmaTrend(price: number, sma50: number, sma200: number): number {
  const priceVsSma50 = sma50 > 0 ? (price - sma50) / sma50 : 0
  const sma50VsSma200 = sma200 > 0 ? (sma50 - sma200) / sma200 : 0
  return clamp(50 + priceVsSma50 * 250 + sma50VsSma200 * 250)
}

function scoreStochastic(k: number): number {
  return clamp(100 - k)
}

// ---- Fundamentale Subscores (0-100, 50 = neutral) --------------------------

function scoreValuation(peRatio: number, industryPe: number, psRatio: number, industryPs: number): number {
  const peDelta = industryPe > 0 ? (industryPe - peRatio) / industryPe : 0
  const psDelta = industryPs > 0 ? (industryPs - psRatio) / industryPs : 0
  return clamp(50 + ((peDelta + psDelta) / 2) * 150)
}

function scoreGrowth(revenueGrowthPercent: number, earningsGrowthPercent: number): number {
  const avgGrowth = (revenueGrowthPercent + earningsGrowthPercent) / 2
  return clamp(50 + avgGrowth * 3)
}

function scoreDebt(debtToEquity: number): number {
  return clamp(72 - debtToEquity * 32)
}

function scoreDividend(dividendYieldPercent: number): number {
  if (dividendYieldPercent <= 0) return 46
  return clamp(46 + dividendYieldPercent * 7, 0, 88)
}

// ---- Aggregation -------------------------------------------------------

export interface RatingInput {
  technical: {
    rsi: number
    macdHistogram: number
    price: number
    sma50: number
    sma200: number
    stochasticK: number
  }
  fundamental: {
    peRatio: number
    industryPe: number
    psRatio: number
    industryPs: number
    revenueGrowthPercent: number
    earningsGrowthPercent: number
    debtToEquity: number
    dividendYieldPercent: number
  }
}

function labelForScore(score: number): SignalRating {
  if (score < 20) return 'starker_verkauf'
  if (score < 40) return 'verkauf'
  if (score < 60) return 'neutral'
  if (score < 80) return 'kauf'
  return 'starker_kauf'
}

export function computeRating(symbol: string, input: RatingInput): Rating {
  const w = RATING_WEIGHTS

  const rawFactors: Array<Omit<RatingFactor, 'contribution'> & { groupWeight: number }> = [
    {
      key: 'rsi',
      label: 'RSI (14)',
      category: 'technical',
      score: scoreRsi(input.technical.rsi),
      weight: w.technical.groupWeight * w.technical.rsi,
      groupWeight: w.technical.groupWeight,
      detail: 'Kontrarisches Momentum-Signal: niedriger RSI = überverkauft = bullisch.',
    },
    {
      key: 'macd',
      label: 'MACD',
      category: 'technical',
      score: scoreMacd(input.technical.macdHistogram, input.technical.price),
      weight: w.technical.groupWeight * w.technical.macd,
      groupWeight: w.technical.groupWeight,
      detail: 'Trendfolge-/Momentum-Signal auf Basis des MACD-Histogramms relativ zum Kurs.',
    },
    {
      key: 'smaTrend',
      label: 'SMA-Trend (50/200)',
      category: 'technical',
      score: scoreSmaTrend(input.technical.price, input.technical.sma50, input.technical.sma200),
      weight: w.technical.groupWeight * w.technical.smaTrend,
      groupWeight: w.technical.groupWeight,
      detail: 'Lage von Kurs, SMA 50 und SMA 200 zueinander (Golden-/Death-Cross-Umfeld).',
    },
    {
      key: 'stochastic',
      label: 'Stochastik',
      category: 'technical',
      score: scoreStochastic(input.technical.stochasticK),
      weight: w.technical.groupWeight * w.technical.stochastic,
      groupWeight: w.technical.groupWeight,
      detail: 'Kontrarisches Signal analog RSI, reagiert schneller auf kurzfristige Extreme.',
    },
    {
      key: 'valuation',
      label: 'Bewertung (KGV/KUV)',
      category: 'fundamental',
      score: scoreValuation(
        input.fundamental.peRatio,
        input.fundamental.industryPe,
        input.fundamental.psRatio,
        input.fundamental.industryPs,
      ),
      weight: w.fundamental.groupWeight * w.fundamental.valuation,
      groupWeight: w.fundamental.groupWeight,
      detail: 'KGV und KUV im Vergleich zum Branchendurchschnitt – günstiger als die Branche wirkt bullisch.',
    },
    {
      key: 'growth',
      label: 'Wachstum',
      category: 'fundamental',
      score: scoreGrowth(input.fundamental.revenueGrowthPercent, input.fundamental.earningsGrowthPercent),
      weight: w.fundamental.groupWeight * w.fundamental.growth,
      groupWeight: w.fundamental.groupWeight,
      detail: 'Umsatz- und Gewinnwachstum gegenüber Vorjahr.',
    },
    {
      key: 'debt',
      label: 'Verschuldung',
      category: 'fundamental',
      score: scoreDebt(input.fundamental.debtToEquity),
      weight: w.fundamental.groupWeight * w.fundamental.debt,
      groupWeight: w.fundamental.groupWeight,
      detail: 'Verschuldungsgrad (Debt/Equity) – niedriger gilt als finanziell solider.',
    },
    {
      key: 'dividend',
      label: 'Dividendenrendite',
      category: 'fundamental',
      score: scoreDividend(input.fundamental.dividendYieldPercent),
      weight: w.fundamental.groupWeight * w.fundamental.dividend,
      groupWeight: w.fundamental.groupWeight,
      detail: 'Höhere Ausschüttungsrendite wertet leicht positiv, ersetzt aber keine Ertragsanalyse.',
    },
  ]

  const factors: RatingFactor[] = rawFactors.map(({ groupWeight: _groupWeight, ...factor }) => ({
    ...factor,
    contribution: round1(factor.score * factor.weight),
  }))

  const score = clamp(round1(factors.reduce((sum, f) => sum + f.contribution, 0)))

  return {
    symbol,
    score,
    label: labelForScore(score),
    factors,
  }
}
