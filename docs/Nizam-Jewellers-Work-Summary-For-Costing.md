# Nizam Jewellers — Project work summary (for costing & proposals)

**Prepared for:** Nizam Jewellers (Mira Road, Thane, Maharashtra)  
**Project:** Customer-facing website + catalogue + enquiries  
**Repository:** `nizam-jewellers` (Angular 17 SPA)  
**Production URL (current):** https://nizamjewellers.vercel.app  
**Document date:** December 2025  

Use this document to justify line items, phases, and ongoing maintenance in a quote or invoice. Amounts are left blank for you to fill in.

---

## 1. Executive summary

A full **jewellery showcase website** was built for Nizam Jewellers: browse **93 products** across **6 categories**, product detail with **metal / purity / diamond / ring-size** options, **WhatsApp-led quoting** (no checkout), **custom design intake** with image upload, **diamond size try-on tool**, trust content (BIS hallmark, GIA, logistics), and **local SEO** focused on **Mira Road**.

Supporting work includes a **catalog pipeline** (import from workshop image folders, spec-text detection, image optimisation), **UI/brand refresh** (champagne ivory theme, typography system), **SEO & structured data**, **Google Tag Manager analytics**, and an optional **Node.js admin/API** layer for future CMS-style catalog management.

---

## 2. Technology stack

| Layer | Technology |
|--------|------------|
| Frontend | Angular 17 (standalone components), SCSS, Tailwind (theme tokens), Bootstrap (partial) |
| Routing | Lazy-loaded routes, scroll restoration |
| Assets | Static catalog JSON + ~500+ optimised product images under `src/assets/catalog/images/` |
| Backend (optional) | Node.js, Express, Prisma (SQLite), multer uploads |
| Hosting pattern | Static SPA (e.g. Vercel) + API proxy for `/api/*` when backend deployed |
| Analytics | Google Tag Manager `GTM-NT9XH2C2`, `dataLayer` / `gtag` events from the app |
| Tooling | 30+ Node maintenance scripts (`scripts/*.mjs`) |

---

## 3. Public website — pages & features

| Route | Deliverable |
|-------|-------------|
| `/` | Home: hero video, brand script title, CTAs, weekly-randomised product gallery, collection categories, scroll sections (workshop, pricing transparency, custom build) |
| `/products` | Category filters, product grid, breadcrumb, SEO per category |
| `/product/:id` | Product detail: multi-view carousel (top/side/pres), specs from catalogue copy, metal variants, purity, natural vs lab-grown diamond, ring size guide modal, **WhatsApp quote** with server-stored enquiry image when API available |
| `/custom-design` | Multi-section form (piece, metal, purity, stone, budget, timeline, file upload), validation, WhatsApp handoff |
| `/try-diamond` | Card calibration + true-mm round diamond visualiser (educational) |
| `/faq` | Searchable FAQ including location (Mira Road), hallmark, orders, delivery |
| `/about` | Brand story, BIS credentials panel, trust badges |
| `/contact` | Visit details, hours, map embed, contact form (when email API configured) |
| `/admin/*` | Staff login, product list, product form (for API-backed catalog — optional go-live) |
| `/**` | 404 page with navigation recovery |

**Global UI:** Navbar (ivory bar, logo), footer (visit, map, hours, trust row, social placeholders), floating WhatsApp contact.

---

## 4. Catalogue & content engineering

| Item | Detail |
|------|--------|
| Product count | **93** SKUs in `products.json` |
| Categories | Ring, bracelet, pendant, bangle, necklace, earring |
| Copy | Structured descriptions (metal, weights, stone details, occasion copy) synced from workshop DOCX/overrides where applicable |
| Images | Per-SKU folders; multiple views (gold, white gold, rose gold where available); import pipeline from external `Products` folder |
| Quality controls | Spec-text detection on images (skip/clean frames with workshop overlay text), smoke tests for product pages, image sanity audits, view deduplication in gallery |
| Regeneration | `npm run catalog:import`, `catalog:generate`, `catalog:refresh`, `catalog:refresh:full`, `seo:sitemap` |

**Notable manual/content fixes:** NAP78 pendant (text on source image handled in pipeline); transparent logo (`NJlogo.png`); workshop and pricing photography on home sections.

---

## 5. Brand, UX & typography

| Area | Work done |
|------|-----------|
| Theme | “Champagne ivory” palette (`#f6f0e6` background, espresso text, gold role tokens: fill / heading / text / on-gold) |
| Typography | Playfair Display for page/section titles; Inter for UI/body; Motterdam script for brand/hero; 16px body, 12px minimum captions |
| Fixes | Custom Design & Contact panels (light surfaces, readable forms); footer warm taupe text; catalog/trust badge minimum font sizes |
| Product UX | White gallery backdrop on product pages; improved option controls and size guide readability |
| Cleanup | Removed unused legacy images and placeholder workshop component; aligned Tailwind `navy` tokens to ivory theme |

**Audit artefact:** `docs/typography-audit.json` (+ scripts `audit-typography.mjs`, `summarize-typography.mjs`).

---

## 6. SEO & discoverability

| Item | Implementation |
|------|----------------|
| Central config | `site-contact.ts` — NAP, Mira Road locality, maps links, BIS fields, `siteUrl` |
| Per-route meta | `SeoService` — titles, descriptions, canonical, Open Graph, Twitter cards |
| Product SEO | Dynamic title/description + `Product` JSON-LD per SKU |
| Site schema | `WebSite` + `JewelryStore` JSON-LD (geo, area served: Mira Road, Bhayandar, Thane) |
| Files | `robots.txt`, auto-generated `sitemap.xml` (93 product URLs + static pages) |
| On-page copy | Mira Road in hero, about, contact, products lead, FAQ |

**Client follow-up for maximum local SEO:** exact shop address & PIN in `site-contact.ts`, Google Business Profile matching NAP, custom domain in `siteUrl` + sitemap.

---

## 7. Analytics & measurement

| Item | Implementation |
|------|----------------|
| Container | **GTM-NT9XH2C2** in `index.html` + noscript iframe |
| Page tracking | `page_view` on every route change (incl. query params) |
| Click tracking | Global `ui_click` (element, text, link, WhatsApp flag) |
| Conversions | `generate_lead` (contact, custom design, product quote), `whatsapp_open`, `view_item` |
| Config | `analytics.config.ts`, optional `NIZAM_GA4_ID` for direct GA4 |

**Client follow-up:** GA4 Configuration tag inside GTM, publish container, map custom events to GA4 reports.

---

## 8. Backend & integrations (built, optional for production)

| Capability | Endpoint / module |
|------------|-------------------|
| Health | `GET /api/health` |
| WhatsApp enquiries | `POST /api/whatsapp/request` — builds share URL, stores upload |
| Catalog merge | `GET /api/catalog` — merges `products.json` with Prisma DB |
| Admin auth | JWT admin login |
| Admin CRUD | Product/category management, image upload to `/uploads` |
| Contact email | `ContactService` → host-dependent (e.g. Resend) |

**Current live mode:** Static catalogue (`preferApi: false`); API used for WhatsApp/image pipeline when proxied in deployment.

---

## 9. Documentation & internal tooling (already in repo)

| Asset | Purpose |
|-------|---------|
| `docs/WEBSITE-REQUIREMENTS.md` | Phase 1 vs Phase 2 scope |
| `docs/Nizam-Jewellers-Website-Requirements.docx` | Formal requirements |
| `docs/Nizam-Jewellers-Phase-1.pdf` / `Phase-2.pdf` / `Website-Guide.pdf` | Layman handouts |
| `docs/font-awesome-icons.md` | Icon → SVG migration notes |
| `scripts/generate-website-requirements-docx.mjs` | Regenerate requirement docs |

---

## 10. Suggested costing breakdown (fill in rates)

Use as a quote template. Hours are **indicative** — adjust to your actual time logs.

| # | Line item | Scope summary | Hours (est.) | Rate | Amount |
|---|-----------|---------------|--------------|------|--------|
| A | **Discovery & requirements** | Goals, WhatsApp-only sales, BIS compliance, phase plan, handouts | | | |
| B | **Frontend application** | All public routes, components, responsive layout, admin shell | | | |
| C | **Product catalogue** | 93 SKUs, 6 categories, carousel/views, filters | | | |
| D | **Catalog pipeline** | Import scripts, text detection, optimise, audits, smoke tests | | | |
| E | **Custom design & enquiries** | Forms, validation, WhatsApp API integration, uploads | | | |
| F | **Diamond try-on tool** | Calibration UX + mm-accurate display | | | |
| G | **Trust & compliance content** | BIS copy, FAQ, about, credentials UI | | | |
| H | **Brand / UI / typography** | Theme, logo fix, typography system, panel visibility fixes | | | |
| I | **SEO & local (Mira Road)** | Meta, schema, sitemap, on-page locality | | | |
| J | **Analytics (GTM + events)** | Container install, page/click/conversion events | | | |
| K | **Backend API & admin** | Express, Prisma, WhatsApp route, admin CRUD (optional go-live) | | | |
| L | **Deployment & config** | Vercel/static build, proxy, env docs | | | |
| M | **QA & UAT support** | Cross-browser checks, catalog smoke, build budgets | | | |
| | **Subtotal** | | | | |
| | **GST / tax (if applicable)** | | | | |
| | **Total** | | | | |

---

## 11. Ongoing services (optional recurring)

| Service | Typical inclusion |
|---------|-------------------|
| Hosting | Vercel/static + optional API VM |
| Domain & SSL | Custom domain pointing to `siteUrl` |
| Catalogue updates | Re-run import/generate when new SKUs arrive |
| GTM/GA4 monitoring | Tag updates, conversion reporting |
| Security patches | Angular/Node dependency updates |
| Content changes | Copy, images, seasonal campaigns |

---

## 12. Out of scope / client dependencies

- Payment gateway / e-commerce cart (explicitly excluded — WhatsApp quotes only).
- Exact Google Maps pin & street address (placeholder Mira Road — needs client address).
- Live Instagram/Facebook URLs (currently `#` placeholders in `site-contact.ts`).
- GA4 property setup inside Google accounts (client owns Analytics/GTM accounts).
- Product photography beyond supplied workshop folders (except listed optimisations/cleanups).
- Hindi/Marathi site version (not built; English `en-IN` only).

---

## 13. Acceptance checklist (what “done” means)

- [ ] All public routes load on production URL without console errors.
- [ ] 93 product pages reachable from `/products` and sitemap.
- [ ] WhatsApp quote flows from product detail and custom design.
- [ ] Contact form succeeds when email API configured on host.
- [ ] BIS certificate PDF and display tagline visible on about/footer.
- [ ] GTM container loads; `page_view` visible in Tag Assistant / GA4 Realtime.
- [ ] Lighthouse: reasonable mobile performance (large image catalogue — ongoing optimise).
- [ ] Custom domain + updated `siteUrl` + regenerated sitemap (when domain live).

---

## 14. Key file references (for technical reviewers)

| Area | Path |
|------|------|
| Routes | `src/app/app.routes.ts` |
| Site & SEO config | `src/app/data/site-contact.ts`, `src/app/services/seo.service.ts` |
| Analytics | `src/app/services/analytics.service.ts`, `src/index.html` (GTM) |
| Catalog | `src/assets/catalog/products.json`, `scripts/import-catalog-images.mjs` |
| API server | `server/src/index.js` |
| Sitemap | `npm run seo:sitemap` → `src/sitemap.xml` |

---

*This summary reflects work completed in the codebase and related documentation as of the document date. For a Word/PDF client copy, paste into your template or run `npm run docs:handout` for existing handout generators.*