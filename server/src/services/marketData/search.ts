import { DEMO_STOCKS } from './stockData.js'
import type { SearchResult } from './types.js'

export function searchStocks(query: string): SearchResult[] {
  const q = query.trim().toLowerCase()
  if (!q) return []

  return DEMO_STOCKS.filter(
    (stock) => stock.symbol.toLowerCase().includes(q) || stock.name.toLowerCase().includes(q),
  )
    .sort((a, b) => {
      // Exakte/beginnende Symbol-Treffer zuerst, dann Namens-Treffer.
      const aSymbolMatch = a.symbol.toLowerCase().startsWith(q) ? 0 : 1
      const bSymbolMatch = b.symbol.toLowerCase().startsWith(q) ? 0 : 1
      return aSymbolMatch - bSymbolMatch
    })
    .slice(0, 8)
    .map((stock) => ({ symbol: stock.symbol, name: stock.name, exchange: stock.exchange }))
}
