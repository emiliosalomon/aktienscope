import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../lib/api'
import { addRecentSearch, getRecentSearches } from '../lib/storage'
import type { SearchResult } from '../types/api'

export function SearchBar({ autoFocus = false }: { autoFocus?: boolean }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<SearchResult[]>([])
  const [recent, setRecent] = useState<SearchResult[]>(() => getRecentSearches())
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(-1)
  const containerRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    const trimmed = query.trim()
    if (!trimmed) {
      setResults([])
      return
    }

    const handle = setTimeout(() => {
      api
        .search(trimmed)
        .then(setResults)
        .catch(() => setResults([]))
    }, 200)

    return () => clearTimeout(handle)
  }, [query])

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const suggestions = query.trim() ? results : recent
  const showRecentHeading = !query.trim() && recent.length > 0

  function selectStock(stock: SearchResult) {
    setRecent(addRecentSearch(stock))
    setQuery('')
    setResults([])
    setOpen(false)
    setActiveIndex(-1)
    navigate(`/stock/${stock.symbol}`)
  }

  function handleKeyDown(e: React.KeyboardEvent) {
    if (!open || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Enter' && activeIndex >= 0) {
      e.preventDefault()
      selectStock(suggestions[activeIndex])
    } else if (e.key === 'Escape') {
      setOpen(false)
    }
  }

  return (
    <div ref={containerRef} className="relative w-full max-w-xl">
      <input
        type="text"
        value={query}
        autoFocus={autoFocus}
        onChange={(e) => {
          setQuery(e.target.value)
          setActiveIndex(-1)
          setOpen(true)
        }}
        onFocus={() => setOpen(true)}
        onKeyDown={handleKeyDown}
        placeholder="Ticker oder Firmenname suchen (z. B. AAPL, Siemens…)"
        className="w-full rounded-lg border border-surface-border bg-surface px-4 py-2.5 text-sm text-slate-100 placeholder:text-slate-500 focus:border-positive/60 focus:ring-1 focus:ring-positive/60 focus:outline-none"
      />

      {open && suggestions.length > 0 && (
        <div className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-surface-border bg-surface-elevated shadow-xl">
          {showRecentHeading && (
            <div className="px-4 pt-2 pb-1 text-xs font-medium tracking-wide text-slate-500 uppercase">
              Letzte Suchen
            </div>
          )}
          <ul>
            {suggestions.map((stock, i) => (
              <li key={stock.symbol}>
                <button
                  type="button"
                  onMouseDown={(e) => e.preventDefault()}
                  onClick={() => selectStock(stock)}
                  className={`flex w-full items-center justify-between px-4 py-2.5 text-left text-sm hover:bg-surface ${
                    i === activeIndex ? 'bg-surface' : ''
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-semibold text-slate-100">{stock.symbol}</span>
                    <span className="text-slate-400">{stock.name}</span>
                  </span>
                  <span className="text-xs text-slate-500">{stock.exchange}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
