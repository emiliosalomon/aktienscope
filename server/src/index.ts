import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import { marketRouter } from './routes/market.js'
import { searchRouter } from './routes/search.js'
import { stocksRouter } from './routes/stocks.js'

const app = express()
const PORT = process.env.PORT ?? 4000

app.use(cors())
app.use(express.json())

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', demoMode: process.env.DEMO_MODE !== 'false' })
})

app.use('/api/search', searchRouter)
app.use('/api/market', marketRouter)
app.use('/api/stocks', stocksRouter)

app.listen(PORT, () => {
  console.log(`AktienScope-Server läuft auf http://localhost:${PORT}`)
})
