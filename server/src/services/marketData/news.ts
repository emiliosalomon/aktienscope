import { createSeededRng, todaySeed } from './prng.js'
import { findStockMeta } from './stockData.js'
import type { NewsFeed, NewsItem, NewsSentiment, UpcomingEvent } from './types.js'

const SOURCES = ['Reuters', 'Bloomberg', 'dpa-AFX', 'MarketWatch', 'Handelsblatt', 'CNBC']

const POSITIVE_TEMPLATES = [
  '{name} übertrifft Analystenerwartungen im letzten Quartal deutlich',
  'Analysten heben Kursziel für {name} nach starkem Ausblick an',
  '{name} kündigt neues Aktienrückkaufprogramm an',
  '{name}-Aktie legt nach positiven Branchendaten zu',
  'Großinvestor baut Position bei {name} weiter aus',
]

const NEUTRAL_TEMPLATES = [
  '{name} stellt neue Produktlinie auf Branchenmesse vor',
  '{name} bestätigt Termin für nächste Quartalszahlen',
  'Was Anleger vor den nächsten Zahlen von {name} wissen sollten',
  '{name} kündigt Führungswechsel im Management an',
  'Marktüberblick: So bewegt sich {name} im Branchenvergleich',
]

const NEGATIVE_TEMPLATES = [
  '{name} enttäuscht mit Ausblick für das laufende Quartal',
  'Analysten senken Kursziel für {name} nach schwachen Daten',
  '{name} sieht sich mit regulatorischen Untersuchungen konfrontiert',
  'Lieferkettenprobleme belasten Produktion bei {name}',
  '{name}-Aktie unter Druck nach Herabstufung durch Rating-Agentur',
]

const SUMMARY_BY_SENTIMENT: Record<NewsSentiment, string[]> = {
  positiv: [
    'Analysten werten die Entwicklung als Bestätigung der mittelfristigen Wachstumsstrategie.',
    'Das Unternehmen profitiert von robuster Nachfrage in seinen Kernmärkten.',
    'Die Reaktion der Anleger fiel überwiegend positiv aus.',
  ],
  neutral: [
    'Konkrete Auswirkungen auf die Geschäftszahlen sind noch nicht abschließend zu beurteilen.',
    'Der Markt reagierte bislang verhalten auf die Meldung.',
    'Weitere Details sollen in den kommenden Wochen folgen.',
  ],
  negativ: [
    'Beobachter sehen kurzfristig erhöhten Anpassungsdruck auf die Prognosen.',
    'Die Nachricht sorgte für spürbaren Gegenwind bei der Aktie.',
    'Analysten mahnen zu erhöhter Vorsicht bei der weiteren Einschätzung.',
  ],
}

function pick<T>(rng: () => number, items: T[]): T {
  return items[Math.floor(rng() * items.length)]
}

function shuffle<T>(rng: () => number, items: T[]): T[] {
  const copy = [...items]
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[copy[i], copy[j]] = [copy[j], copy[i]]
  }
  return copy
}

function sentimentFromRng(rng: () => number): NewsSentiment {
  const r = rng()
  if (r < 0.4) return 'positiv'
  if (r < 0.75) return 'neutral'
  return 'negativ'
}

/**
 * Zieht Texte je Sentiment ohne Zurücklegen (bis der jeweilige Vorrat
 * erschöpft ist), damit z. B. dieselbe Schlagzeile oder Zusammenfassung nicht
 * mehrfach im selben Feed auftaucht.
 */
function createSentimentPicker(rng: () => number, poolsBySentiment: Record<NewsSentiment, string[]>) {
  const shuffled: Record<NewsSentiment, string[]> = {
    positiv: shuffle(rng, poolsBySentiment.positiv),
    neutral: shuffle(rng, poolsBySentiment.neutral),
    negativ: shuffle(rng, poolsBySentiment.negativ),
  }
  const cursor: Record<NewsSentiment, number> = { positiv: 0, neutral: 0, negativ: 0 }

  return (sentiment: NewsSentiment): string => {
    const pool = shuffled[sentiment]
    if (cursor[sentiment] >= pool.length) {
      shuffled[sentiment] = shuffle(rng, pool)
      cursor[sentiment] = 0
    }
    return shuffled[sentiment][cursor[sentiment]++]
  }
}

export function generateNews(symbol: string): NewsFeed | null {
  const meta = findStockMeta(symbol)
  if (!meta) return null

  // Über den Tages-Seed ändert sich der Feed einmal pro Tag, bleibt aber innerhalb
  // des Tages stabil (kein "Springen" bei jedem Request).
  const rng = createSeededRng(`${symbol}-news-${todaySeed()}`)
  const now = Date.now()
  const nextHeadline = createSentimentPicker(rng, {
    positiv: POSITIVE_TEMPLATES,
    neutral: NEUTRAL_TEMPLATES,
    negativ: NEGATIVE_TEMPLATES,
  })
  const nextSummary = createSentimentPicker(rng, SUMMARY_BY_SENTIMENT)

  const items: NewsItem[] = Array.from({ length: 7 }).map((_, i) => {
    const sentiment = sentimentFromRng(rng)
    const headline = nextHeadline(sentiment).replace('{name}', meta.name)
    const hoursAgo = i * 6 + Math.floor(rng() * 5)
    const publishedAt = new Date(now - hoursAgo * 60 * 60 * 1000).toISOString()

    return {
      id: `${symbol}-news-${i}`,
      headline,
      source: pick(rng, SOURCES),
      url: '#',
      publishedAt,
      sentiment,
      summary: nextSummary(sentiment),
    }
  })

  const events: UpcomingEvent[] = []
  const daysToEarnings = 5 + Math.floor(rng() * 60)
  events.push({
    type: 'earnings',
    label: 'Nächste Quartalszahlen',
    date: new Date(now + daysToEarnings * 24 * 60 * 60 * 1000).toISOString(),
  })

  if (meta.dividendPaying) {
    const daysToDividend = 3 + Math.floor(rng() * 80)
    events.push({
      type: 'dividend',
      label: 'Ex-Dividenden-Tag',
      date: new Date(now + daysToDividend * 24 * 60 * 60 * 1000).toISOString(),
    })
  }

  return { symbol, items, events }
}
