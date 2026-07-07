import { Link, Outlet } from 'react-router-dom'
import { Disclaimer } from './Disclaimer'

export function Layout() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-surface-border bg-surface-elevated">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Link to="/" className="text-lg font-semibold tracking-tight">
            📈 Aktien<span className="text-positive">Scope</span>
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6">
        <Outlet />
      </main>

      <footer className="border-t border-surface-border px-4 py-4">
        <div className="mx-auto max-w-6xl">
          <Disclaimer />
        </div>
      </footer>
    </div>
  )
}
