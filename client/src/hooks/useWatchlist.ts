import { useCallback, useState } from 'react'
import { getWatchlist, toggleWatchlist } from '../lib/storage'
import type { SearchResult } from '../types/api'

export function useWatchlist() {
  const [watchlist, setWatchlist] = useState<SearchResult[]>(() => getWatchlist())

  const toggle = useCallback((stock: SearchResult) => {
    setWatchlist(toggleWatchlist(stock))
  }, [])

  const isWatched = useCallback((symbol: string) => watchlist.some((s) => s.symbol === symbol), [watchlist])

  return { watchlist, toggle, isWatched }
}
