# AktienScope

Web-App zur Aktiensuche mit technischer + fundamentaler Analyse, einer
aggregierten Gesamt-Einstufung, Chart und aktuellen News.

> ⚠️ Automatisch generierte Analyse, keine Anlageberatung.

## Status

Aktuell: Projektgrundgerüst + vollständiger Demo-Modus (Schritte 1–2). Die
App läuft ohne API-Keys mit realistischen, in sich konsistenten Mock-Daten
(Kurse, Chart-Historie, technische Indikatoren, Fundamentaldaten,
Gesamt-Einstufung, News). Echte API-Anbindung (Finnhub/Alpha Vantage) und
ausführliche Setup-Doku folgen in den nächsten Schritten.

### Demo-Modus

- Zehn Demo-Aktien (u. a. AAPL, MSFT, TSLA, NVDA, SAP, Siemens) mit
  deterministisch generierten Kursreihen – RSI/MACD/SMA/Stochastik werden
  aus diesen Kursreihen echt berechnet, nicht zufällig erzeugt.
- Die Gewichtung der Gesamt-Einstufung ist zentral in `server/src/rating.ts`
  gekapselt.
- Marktdatenquellen sind hinter dem `MarketDataProvider`-Interface
  (`server/src/services/marketData/`) gekapselt; der Mock-Provider lässt
  sich später durch einen echten Provider ersetzen, ohne dass sich Routen
  oder Frontend ändern müssen.

## Struktur

Monorepo mit npm Workspaces:

```
aktienscope/
├── client/   Vite + React + TypeScript + Tailwind CSS (Frontend)
└── server/   Node.js + Express + TypeScript (Backend, API-Proxy)
```

- Das Frontend spricht nur mit dem eigenen Backend (`/api/...`), nie direkt
  mit externen APIs – so bleiben API-Keys ausschließlich serverseitig.
- Im Dev-Modus proxyt Vite `/api`-Requests an den Express-Server (Port 4000).

## Setup

```bash
npm install        # installiert client + server (npm Workspaces)
npm run dev         # startet Frontend (5173) + Backend (4000) parallel
```

Einzeln starten:

```bash
npm run dev:client  # nur Vite-Dev-Server
npm run dev:server  # nur Express-Server
```

Backend-Umgebungsvariablen: `server/.env.example` nach `server/.env`
kopieren und Werte eintragen (Details folgen in einem späteren Schritt).
