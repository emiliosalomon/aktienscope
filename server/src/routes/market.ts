import { Router } from 'express'
import { marketDataProvider } from '../services/marketData/index.js'

export const marketRouter = Router()

marketRouter.get('/overview', async (_req, res) => {
  const overview = await marketDataProvider.getMarketOverview()
  res.json(overview)
})

marketRouter.get('/movers', async (_req, res) => {
  const movers = await marketDataProvider.getMarketMovers()
  res.json(movers)
})
