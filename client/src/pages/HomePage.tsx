import { MarketOverview } from '../components/MarketOverview'
import { MoversList } from '../components/MoversList'
import { SearchBar } from '../components/SearchBar'
import { WatchlistCard } from '../components/WatchlistCard'

export function HomePage() {
  return (
    <div className="space-y-6">
      <section className="space-y-3 py-4 text-center">
        <h1 className="text-2xl font-semibold sm:text-3xl">Aktien suchen &amp; analysieren</h1>
        <p className="text-sm text-slate-400">
          Technische + fundamentale Analyse, Gesamt-Einstufung, Chart und News auf einen Blick.
        </p>
        <div className="flex justify-center">
          <SearchBar autoFocus />
        </div>
      </section>

      <MarketOverview />
      <MoversList />
      <WatchlistCard />
    </div>
  )
}
