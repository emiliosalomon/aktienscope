import { Router } from 'express'
import { marketDataProvider } from '../services/marketData/index.js'
import type { ChartRange } from '../services/marketData/types.js'

export const stocksRouter = Router()

const VALID_RANGES: ChartRange[] = ['1D', '1W', '1M', '6M', '1J', '5J', 'MAX']

stocksRouter.get('/:symbol/profile', async (req, res) => {
  const profile = await marketDataProvider.getProfile(req.params.symbol)
  if (!profile) return res.status(404).json({ error: 'Aktie nicht gefunden' })
  res.json(profile)
})

stocksRouter.get('/:symbol/quote', async (req, res) => {
  const quote = await marketDataProvider.getQuote(req.params.symbol)
  if (!quote) return res.status(404).json({ error: 'Aktie nicht gefunden' })
  res.json(quote)
})

stocksRouter.get('/:symbol/candles', async (req, res) => {
  const rangeParam = typeof req.query.range === 'string' ? req.query.range.toUpperCase() : '1M'
  const range = VALID_RANGES.includes(rangeParam as ChartRange) ? (rangeParam as ChartRange) : null
  if (!range) {
    return res.status(400).json({ error: `Ungültiger Zeitraum. Erlaubt: ${VALID_RANGES.join(', ')}` })
  }

  const candles = await marketDataProvider.getCandles(req.params.symbol, range)
  if (candles.length === 0) return res.status(404).json({ error: 'Aktie nicht gefunden' })
  res.json(candles)
})

stocksRouter.get('/:symbol/technical', async (req, res) => {
  const technical = await marketDataProvider.getTechnicalAnalysis(req.params.symbol)
  if (!technical) return res.status(404).json({ error: 'Aktie nicht gefunden' })
  res.json(technical)
})

stocksRouter.get('/:symbol/fundamentals', async (req, res) => {
  const fundamentals = await marketDataProvider.getFundamentals(req.params.symbol)
  if (!fundamentals) return res.status(404).json({ error: 'Aktie nicht gefunden' })
  res.json(fundamentals)
})

stocksRouter.get('/:symbol/rating', async (req, res) => {
  const rating = await marketDataProvider.getRating(req.params.symbol)
  if (!rating) return res.status(404).json({ error: 'Aktie nicht gefunden' })
  res.json(rating)
})

stocksRouter.get('/:symbol/news', async (req, res) => {
  const news = await marketDataProvider.getNews(req.params.symbol)
  if (!news) return res.status(404).json({ error: 'Aktie nicht gefunden' })
  res.json(news)
})
