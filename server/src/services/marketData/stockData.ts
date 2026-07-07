import type { StockExchange, StockProfile } from './types.js'

/**
 * Stammdaten der Demo-Aktien. `basePrice` ist der aktuelle Ankerkurs, von dem
 * aus alle Kursreihen rückwärts generiert werden (siehe candles.ts) –
 * `volatility` steuert, wie stark der jeweilige Titel in der Mock-Historie
 * schwankt.
 */
export interface StockMeta extends StockProfile {
  basePrice: number
  volatility: number // ungefähre erwartete Tagesschwankung in Prozent (z. B. 0.02 = 2%)
  dividendPaying: boolean
}

export const DEMO_STOCKS: StockMeta[] = [
  {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Technologie',
    industry: 'Unterhaltungselektronik',
    description:
      'Apple entwickelt und vertreibt Consumer-Hardware (iPhone, Mac, iPad), Wearables sowie Software- und Service-Angebote.',
    basePrice: 227.5,
    volatility: 0.016,
    dividendPaying: true,
  },
  {
    symbol: 'MSFT',
    name: 'Microsoft Corporation',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Technologie',
    industry: 'Software – Infrastruktur',
    description:
      'Microsoft entwickelt Betriebssysteme, Produktivitätssoftware und betreibt mit Azure eine der größten Cloud-Plattformen der Welt.',
    basePrice: 431.2,
    volatility: 0.014,
    dividendPaying: true,
  },
  {
    symbol: 'GOOGL',
    name: 'Alphabet Inc.',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Kommunikationsdienste',
    industry: 'Internet-Content & Information',
    description:
      'Alphabet ist die Muttergesellschaft von Google und erzielt den Großteil des Umsatzes über Werbung, daneben Cloud und weitere Wetten (Waymo, DeepMind).',
    basePrice: 178.3,
    volatility: 0.018,
    dividendPaying: false,
  },
  {
    symbol: 'AMZN',
    name: 'Amazon.com, Inc.',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Zyklische Konsumgüter',
    industry: 'Internet-Einzelhandel',
    description:
      'Amazon betreibt den größten E-Commerce-Marktplatz der westlichen Welt sowie mit AWS die marktführende Cloud-Infrastruktur.',
    basePrice: 196.8,
    volatility: 0.02,
    dividendPaying: false,
  },
  {
    symbol: 'TSLA',
    name: 'Tesla, Inc.',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Zyklische Konsumgüter',
    industry: 'Automobilhersteller',
    description:
      'Tesla entwickelt und produziert Elektrofahrzeuge, Energiespeicher und Solartechnik.',
    basePrice: 248.5,
    volatility: 0.035,
    dividendPaying: false,
  },
  {
    symbol: 'NVDA',
    name: 'NVIDIA Corporation',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Technologie',
    industry: 'Halbleiter',
    description:
      'NVIDIA entwickelt GPUs für Gaming, Rechenzentren und KI-Beschleuniger und ist zentraler Zulieferer der KI-Infrastruktur.',
    basePrice: 135.4,
    volatility: 0.03,
    dividendPaying: true,
  },
  {
    symbol: 'META',
    name: 'Meta Platforms, Inc.',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Kommunikationsdienste',
    industry: 'Internet-Content & Information',
    description:
      'Meta betreibt Facebook, Instagram und WhatsApp und investiert stark in KI sowie das Metaverse-Geschäft (Reality Labs).',
    basePrice: 587.9,
    volatility: 0.022,
    dividendPaying: true,
  },
  {
    symbol: 'SAP',
    name: 'SAP SE',
    exchange: 'XETRA',
    currency: 'EUR',
    sector: 'Technologie',
    industry: 'Software – Anwendungen',
    description:
      'SAP ist Europas größter Softwarehersteller und Marktführer bei Unternehmenssoftware (ERP), zunehmend als Cloud-Abo-Modell.',
    basePrice: 214.6,
    volatility: 0.013,
    dividendPaying: true,
  },
  {
    symbol: 'SIE.DE',
    name: 'Siemens AG',
    exchange: 'XETRA',
    currency: 'EUR',
    sector: 'Industrie',
    industry: 'Industriekonglomerat',
    description:
      'Siemens ist ein deutscher Industriekonzern mit Schwerpunkten in Automatisierung, Digitalisierung, Bahntechnik und Gesundheitstechnik.',
    basePrice: 189.4,
    volatility: 0.015,
    dividendPaying: true,
  },
  {
    symbol: 'ASML',
    name: 'ASML Holding N.V.',
    exchange: 'NASDAQ',
    currency: 'USD',
    sector: 'Technologie',
    industry: 'Halbleiterausrüstung',
    description:
      'ASML ist weltweit einziger Hersteller von EUV-Lithografiesystemen und damit unverzichtbar für die Chipproduktion modernster Prozessknoten.',
    basePrice: 712.3,
    volatility: 0.024,
    dividendPaying: true,
  },
]

export function findStockMeta(symbol: string): StockMeta | undefined {
  const normalized = symbol.trim().toUpperCase()
  return DEMO_STOCKS.find((s) => s.symbol === normalized)
}

export function listExchanges(): StockExchange[] {
  return ['NASDAQ', 'NYSE', 'XETRA']
}
