import { Router } from 'express'
import { marketDataProvider } from '../services/marketData/index.js'

export const searchRouter = Router()

searchRouter.get('/', async (req, res) => {
  const query = typeof req.query.q === 'string' ? req.query.q : ''
  const results = await marketDataProvider.search(query)
  res.json(results)
})
