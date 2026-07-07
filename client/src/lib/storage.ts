import type { SearchResult } from '../types/api'

const WATCHLIST_KEY = 'aktienscope:watchlist'
const RECENT_SEARCHES_KEY = 'aktienscope:recent-searches'
const MAX_RECENT_SEARCHES = 6

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : fallback
  } catch {
    return fallback
  }
}

function writeJson(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value))
}

export function getWatchlist(): SearchResult[] {
  return readJson<SearchResult[]>(WATCHLIST_KEY, [])
}

export function isInWatchlist(symbol: string): boolean {
  return getWatchlist().some((s) => s.symbol === symbol)
}

export function toggleWatchlist(stock: SearchResult): SearchResult[] {
  const current = getWatchlist()
  const next = isInWatchlist(stock.symbol)
    ? current.filter((s) => s.symbol !== stock.symbol)
    : [...current, stock]
  writeJson(WATCHLIST_KEY, next)
  return next
}

export function getRecentSearches(): SearchResult[] {
  return readJson<SearchResult[]>(RECENT_SEARCHES_KEY, [])
}

export function addRecentSearch(stock: SearchResult): SearchResult[] {
  const current = getRecentSearches().filter((s) => s.symbol !== stock.symbol)
  const next = [stock, ...current].slice(0, MAX_RECENT_SEARCHES)
  writeJson(RECENT_SEARCHES_KEY, next)
  return next
}
