# Loyallet — Frontend Next.js

Interface **App Router** + **TypeScript**, design aligné sur le prototype HTML (thème or / ink, Syne + DM Sans). Appels API via **`fetch`** uniquement (pas d’axios).

## Prérequis

- Node.js 20+
- API Laravel en marche (`backend`) avec CORS ouverte en dev (défaut Laravel `allowed_origins: *` sur `api/*`).

## Installation

```bash
cd frontend
npm install
cp .env.local.example .env.local
```

Éditer `.env.local` :

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

Côté Laravel, définir aussi `FRONTEND_URL=http://localhost:3000` pour les liens QR générés par l’API.

## Développement

```bash
npm run dev
```

Ouvrir [http://localhost:3000](http://localhost:3000).

## Pages

| Chemin | Rôle |
|--------|------|
| `/` | Accueil |
| `/login`, `/register` | Commerçant |
| `/merchant/*` | Dashboard (stats, clients, campagnes, carte + QR + perso programme) |
| `/join/[slug]` | Inscription client après scan QR (ex. seed `demo-cafe`) |

## Build

```bash
npm run build
npm start
```
