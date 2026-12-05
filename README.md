# Nizam Jewellers

Angular 17 storefront for **Nizam Jewellers** (Mumbai) — static product catalogue, WhatsApp quotes, custom design requests.

## Documentation

- **[Website requirements](docs/WEBSITE-REQUIREMENTS.md)** — **Phase 1 (frozen)** + **Phase 2** roadmap (admin, APIs, database)
- **Layman handoff (flow diagrams, no commands):** [Phase 1 PDF](docs/Nizam-Jewellers-Phase-1.pdf) · [Phase 2 PDF](docs/Nizam-Jewellers-Phase-2.pdf) · [combined guide PDF](docs/Nizam-Jewellers-Website-Guide.pdf) · [Word](docs/Nizam-Jewellers-Website-Guide.docx)
- **[Catalog assets](src/assets/catalog/README.md)** — image naming, import scripts

## Quick start

```bash
npm install
npm start                 # http://localhost:4200

# Optional — WhatsApp quote API + inquiry log (port 4001)
npm run server:setup
npm run server:dev
```

## Catalogue maintenance

```bash
npm run catalog:import
npm run catalog:sync-docx
npm run catalog:generate
npm run catalog:optimize
npm run catalog:sanity
```

## WhatsApp

- Shop number (frozen): **+91 86554 31567** → `https://wa.me/918655431567`
- Config: `src/app/data/site-contact.ts`
- Quote API: `POST /api/whatsapp/request` — see `docs/WEBSITE-REQUIREMENTS.md`

## Build

```bash
npm run build
```

Output: `dist/nizam-jewellers/browser`