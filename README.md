# AktienScope

Web-App zur Aktiensuche mit technischer + fundamentaler Analyse, einer
aggregierten Gesamt-Einstufung, Chart und aktuellen News.

> ⚠️ Automatisch generierte Analyse, keine Anlageberatung.

## Status

Aktuell: Projektgrundgerüst (Schritt 1). Demo-Modus mit Mock-Daten,
UI-Komponenten, echte API-Anbindung und ausführliche Setup-Doku folgen in
den nächsten Schritten.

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
