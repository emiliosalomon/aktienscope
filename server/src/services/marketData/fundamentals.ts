import { createSeededRng } from './prng.js'
import { findStockMeta } from './stockData.js'
import type { Fundamentals, FundamentalMetric } from './types.js'

/** Grobe Branchendurchschnitte je Sektor, dienen als Vergleichswert pro Kennzahl. */
const SECTOR_AVERAGES: Record<
  string,
  {
    pe: number
    ps: number
    dividendYield: number
    debtToEquity: number
    revenueGrowth: number
    earningsGrowth: number
  }
> = {
  Technologie: { pe: 32, ps: 8, dividendYield: 0.7, debtToEquity: 0.45, revenueGrowth: 11, earningsGrowth: 14 },
  Kommunikationsdienste: { pe: 24, ps: 6, dividendYield: 0.3, debtToEquity: 0.4, revenueGrowth: 9, earningsGrowth: 12 },
  'Zyklische Konsumgüter': { pe: 27, ps: 2.5, dividendYield: 0.5, debtToEquity: 0.6, revenueGrowth: 8, earningsGrowth: 10 },
  Industrie: { pe: 19, ps: 1.8, dividendYield: 2.4, debtToEquity: 0.75, revenueGrowth: 5, earningsGrowth: 6 },
}

function round1(n: number): number {
  return Math.round(n * 10) / 10
}

function jitter(rng: () => number, base: number, spreadPct: number): number {
  const factor = 1 + (rng() - 0.5) * 2 * spreadPct
  return base * factor
}

export function generateFundamentals(symbol: string): Fundamentals | null {
  const meta = findStockMeta(symbol)
  if (!meta) return null

  const sectorAvg = SECTOR_AVERAGES[meta.sector] ?? SECTOR_AVERAGES.Technologie
  const rng = createSeededRng(`${symbol}-fundamentals`)

  // Ausstehende Aktien grob im Bereich großer Standardwerte (1-16 Mrd. Stück).
  const sharesOutstanding = 1_000_000_000 + rng() * 15_000_000_000
  const marketCap = Math.round(meta.basePrice * sharesOutstanding)

  const peRatio = round1(jitter(rng, sectorAvg.pe, 0.35))
  const psRatio = round1(jitter(rng, sectorAvg.ps, 0.4))
  const dividendYield = meta.dividendPaying ? round1(Math.max(jitter(rng, sectorAvg.dividendYield || 1.2, 0.5), 0.1)) : 0
  const debtToEquity = round1(Math.max(jitter(rng, sectorAvg.debtToEquity, 0.4), 0.05))
  const revenueGrowth = round1(jitter(rng, sectorAvg.revenueGrowth, 0.6))
  const earningsGrowth = round1(jitter(rng, sectorAvg.earningsGrowth, 0.8))

  const metrics: FundamentalMetric[] = [
    { key: 'peRatio', label: 'KGV', value: peRatio, unit: 'x', industryAverage: sectorAvg.pe },
    { key: 'psRatio', label: 'KUV', value: psRatio, unit: 'x', industryAverage: sectorAvg.ps },
    {
      key: 'dividendYield',
      label: 'Dividendenrendite',
      value: dividendYield,
      unit: '%',
      industryAverage: round1(sectorAvg.dividendYield),
    },
    {
      key: 'debtToEquity',
      label: 'Verschuldungsgrad (D/E)',
      value: debtToEquity,
      unit: 'ratio',
      industryAverage: sectorAvg.debtToEquity,
    },
    {
      key: 'revenueGrowth',
      label: 'Umsatzwachstum (YoY)',
      value: revenueGrowth,
      unit: '%',
      industryAverage: sectorAvg.revenueGrowth,
    },
    {
      key: 'earningsGrowth',
      label: 'Gewinnwachstum (YoY)',
      value: earningsGrowth,
      unit: '%',
      industryAverage: sectorAvg.earningsGrowth,
    },
  ]

  return {
    symbol,
    industry: meta.industry,
    marketCap,
    metrics,
  }
}

export function getFundamentalRatingInputs(symbol: string) {
  const fundamentals = generateFundamentals(symbol)
  if (!fundamentals) return null

  const byKey = Object.fromEntries(fundamentals.metrics.map((m) => [m.key, m]))
  return {
    peRatio: byKey.peRatio.value,
    industryPe: byKey.peRatio.industryAverage,
    psRatio: byKey.psRatio.value,
    industryPs: byKey.psRatio.industryAverage,
    revenueGrowthPercent: byKey.revenueGrowth.value,
    earningsGrowthPercent: byKey.earningsGrowth.value,
    debtToEquity: byKey.debtToEquity.value,
    dividendYieldPercent: byKey.dividendYield.value,
  }
}
