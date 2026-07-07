import { MockMarketDataProvider } from './mockProvider.js'
import type { MarketDataProvider } from './types.js'

/**
 * Zentrale Stelle, die die aktive Datenquelle auswählt. Aktuell existiert nur
 * der Mock-Provider; echte Anbindungen (Finnhub, Alpha Vantage als Fallback)
 * werden hier als weitere `case`s ergänzt, sobald sie implementiert sind.
 * Routen importieren ausschließlich `marketDataProvider` und kennen die
 * konkrete Datenquelle nicht.
 */
function createProvider(): MarketDataProvider {
  return new MockMarketDataProvider()
}

export const marketDataProvider: MarketDataProvider = createProvider()

export * from './types.js'
