# Nizam Jewellers — Website requirements

**Production URL:** `https://nizamjewellers.vercel.app` (update in `site-contact.ts` when the domain changes)

**Layman handouts (flow diagrams):** `docs/Nizam-Jewellers-Phase-1.pdf` · `docs/Nizam-Jewellers-Phase-2.pdf` · combined `docs/Nizam-Jewellers-Website-Guide.pdf` · `docs/Nizam-Jewellers-Website-Guide.docx`

---

## Phase overview

| | **Phase 1 (frozen — delivered)** | **Phase 2 (planned)** |
|---|-----------------------------------|------------------------|
| **Audience** | Public customers | Shop staff + developer |
| **Customer site** | Angular 17 SPA — browse, detail, WhatsApp quotes | Same UX; catalogue fed by API/DB |
| **Catalogue** | Static `products.json` + images in repo (bracelet, bangle, earring, pendent); sample rings/necklaces | Database-backed; admin CRUD; all categories |
| **Admin** | Not for shop use (routes exist in codebase only) | Login, product manager, image uploads |
| **API** | `POST /api/whatsapp/request` (enquiry + image save); optional `GET /api/catalog` | Full catalog API, admin REST, enquiry store in DB |
| **Database** | Enquiry log file + upload folder only | Prisma/SQLite (or hosted DB) for products, categories, inquiries |
| **Payments** | None — WhatsApp only | Unchanged unless product owner requests later |

---

# Phase 1 — Frozen scope (current delivery)

**Stack:** Angular 17 static SPA + Node API for WhatsApp inquiries (catalogue remains bundled static: `preferApi: false`).

This section freezes the public website, static catalogue behaviour, and WhatsApp + image upload.

---

## 1. Goals

| Goal | How |
|------|-----|
| Showcase jewellery collections | Static catalogue JSON + images in the repo |
| No cart / checkout | Quotes only via **WhatsApp** |
| Product detail customisation | Metal, purity, diamond type (and ring size on rings) — sent in the WhatsApp message |
| Custom design intake | Form + optional reference **image upload** |
| Trust & compliance | BIS hallmark copy, FAQ, contact, about |
| SEO | Per-route meta, `sitemap.xml`, canonical URL in `site-contact.ts` |

---

## 2. Public pages (frozen scope)

| Route | Purpose |
|-------|---------|
| `/` | Home — hero video, collections strip, scroll sections |
| `/products` | Category filters + product grid |
| `/products?category={id}` | Filter: `ring`, `bracelet`, `pendent`, `bangle`, `necklace`, `earring`, `all` |
| `/product/:id` | Detail — image carousel (top → side → front), specs, WhatsApp quote |
| `/custom-design` | Bespoke request form + image upload |
| `/try-diamond` | Round diamond size reference (educational) |
| `/faq` | Static Q&A |
| `/about` | Brand story |
| `/contact` | Contact details (+ email form if Resend configured on host) |
| `/admin/*` | **Optional** — product CRUD when API + DB are used (not required for static catalogue) |

404 → friendly page with links home / WhatsApp.

---

## 3. Static catalogue (source of truth)

**Frozen decision:** The live product list for **bracelet, bangle, earring, and pendent** comes from **bundled files**, not a live CMS.

| Asset | Path |
|-------|------|
| Generated catalogue | `src/assets/catalog/products.json` |
| Copy overrides | `src/assets/catalog/product-overrides.json` |
| Placeholder rings/necklaces | `src/assets/catalog/catalog-baseline-products.json` |
| Images | `src/assets/catalog/images/{bracelets,bangles,earrings,pendants}/` |

**App config:** `src/app/config/catalog-api.config.ts`

- `preferApi: **false**` — SPA reads `assets/catalog/products.json` (+ small seed in `products.data.ts` for rings/necklaces).
- `staticCatalog` includes a cache-bust query; bump version when you regenerate the JSON.

**Regenerate workflow** (when SKU packs change in Downloads):

```bash
npm run catalog:import          # copy images from Downloads
npm run catalog:sync-docx       # earring/pendant copy from Word files
npm run catalog:generate        # rebuild products.json
npm run catalog:optimize        # resize/compress images (recommended)
npm run catalog:sanity          # verify every JSON image path exists on disk
npm run catalog:audit-views     # compare angles vs Downloads folders
```

**Product detail behaviour (frozen):**

- Default metal: **Yellow Gold**
- Carousel order: **Top → Side → Front**
- Listing/display image: yellow gold, prefer **top** view when present
- SKU shown as **Ref.** (`tag` from Word/API, e.g. `NNP129`)

See also: `src/assets/catalog/README.md`

---

## 4. Contact & WhatsApp (frozen)

### 4.1 Single source — frontend

File: **`src/app/data/site-contact.ts`**

| Field | Current value |
|-------|----------------|
| Phone (display) | `+91 86554 31567` |
| WhatsApp (`wa.me` number, no `+`) | `918655431567` |
| Default chat text | `Hello Nizam Jewellers, I would like to enquire about your jewellery collection.` |

**Direct WhatsApp link (no API):**

```text
https://wa.me/918655431567?text=<url-encoded message>
```

Helper: `whatsAppUrl(text?)` in the same file.

Used by: footer, contact page, floating button, and **fallback** when the API fails.

### 4.2 Quote flows (product + custom design)

Both use **`WhatsappRequestService`** → `POST /api/whatsapp/request` (multipart).

| Flow | `type` | Image handling |
|------|--------|----------------|
| Product detail — “Get Custom Price on WhatsApp” | `product_inquiry` | Sends `imageUrl` (absolute URL of current carousel image) + product URL |
| Custom design — “Send request on WhatsApp” | `custom_design` | Optional `image` file (JPEG/PNG/WebP/GIF, max 8 MB) uploaded to server |

**On success:** API returns `whatsappShareUrl`; browser opens WhatsApp with a pre-filled message.  
**On failure:** App opens `wa.me/918655431567` with a client-built fallback message (no upload link).

### 4.3 API contract — `POST /api/whatsapp/request`

**Implementation:** `server/src/whatsapp-request.js` (registered in `server/src/index.js`)

**Request:** `multipart/form-data`

**Product inquiry fields:**

- `type` = `product_inquiry`
- `productId`, `productName`, `sku`, `category`, `color`, `purity`, `diamondType`
- `ringSize` (optional), `description` (optional)
- `imageUrl` — site-relative or absolute path to the product image
- `productUrl` — current page URL

**Custom design fields:**

- `type` = `custom_design`
- `name`, `phone`, `email` (optional), `pieceType`, `metal`, `purity`, `diamondType`
- `budget`, `occasion`, `timeline`, `sizeNotes` (optional), `description`
- `image` — optional file field

**Response:**

```json
{
  "data": {
    "id": "<uuid>",
    "imageUrl": "https://…/uploads/… or product image URL",
    "message": "plain text body sent to WhatsApp",
    "whatsappShareUrl": "https://wa.me/918655431567?text=…"
  }
}
```

**Persistence (frozen):** Each request is appended as one JSON line to:

`server/data/whatsapp-inquiries.jsonl`

Uploaded reference images are stored under:

`server/uploads/` → served at **`/uploads/{filename}`**

**Environment (API)** — `server/.env.example`:

| Variable | Purpose |
|----------|---------|
| `WHATSAPP_NUMBER` | Same as frontend: `918655431567` |
| `PUBLIC_SITE_URL` | e.g. `https://nizamjewellers.vercel.app` — builds absolute `imageUrl` in messages |
| `PORT` | `4001` (matches `proxy.conf.json` for `ng serve`) |
| `CORS_ORIGIN` | `http://localhost:4200` |

### 4.4 Local development

```bash
# Terminal 1
npm start                    # ng serve → :4200, proxies /api and /uploads to :4001

# Terminal 2
cd server && npm run dev     # API on :4001
```

Proxy: `proxy.conf.json` → `http://localhost:4001`

### 4.5 Production

- **SPA:** Vercel (`vercel.json`) — static Angular build; rewrites `/api/*` to `https://nizam-jewellers-api.vercel.app/api/*`.
- **API** must expose the same routes: `/api/whatsapp/request`, `/api/catalog` (optional if `preferApi: false`), `/uploads/*` static.

**Contact form email** (separate): Vercel serverless `api/contact.js` via Resend — optional; not used for product quotes.

---

## 5. What is *not* in scope (Phase 1)

- Online payment / cart
- Customer accounts
- Live inventory sync
- Automatic pricing on the site (prices only via WhatsApp)
- Staff-facing admin panel (Phase 2)
- Editing catalogue in production without a developer publish (Phase 2 admin)

---

# Phase 2 — Planned (admin, APIs, database)

**Goal:** Let Nizam staff manage the catalogue and view enquiries without editing files in the repository.

### Deliverables (planned)

| Area | Description |
|------|-------------|
| **Admin panel** | Secure login at `/admin` — list/add/edit/delete products; upload listing and gold/white/rose images (already scaffolded in Angular: `admin-login`, `admin-products`, `admin-product-form`) |
| **Database** | Persist `Category` and `Product` (Prisma schema exists in `server/prisma/schema.prisma`; seed from `products.json` today) |
| **Public catalog API** | `GET /api/catalog` — merge DB products with workshop JSON; set `preferApi: true` when DB is canonical |
| **Admin APIs** | `POST/PUT/DELETE /api/admin/products`, JWT auth (`server/src/auth.js`) |
| **Enquiries** | Store WhatsApp/custom-design requests in DB (today: `server/data/whatsapp-inquiries.jsonl`) |
| **Hosting** | API on `nizam-jewellers-api.vercel.app` (already referenced in `vercel.json` rewrites) |

### Phase 2 does not change (unless requested later)

- WhatsApp-first sales (no checkout)
- Public page routes and customer flows from Phase 1
- Shop WhatsApp number: `918655431567`

### Phase 2 acceptance (draft)

- Staff can log in, add a SKU with photos, and see it on the public site without a code deploy
- Rings and necklaces managed like bracelet/bangle/earring/pendent
- Enquiry list visible in admin with image links

---

## 6. Key source files (quick index)

| Area | File |
|------|------|
| WhatsApp number & site URL | `src/app/data/site-contact.ts` |
| Catalogue loading | `src/app/services/product-catalog.service.ts` |
| Static vs API flag | `src/app/config/catalog-api.config.ts` |
| WhatsApp POST client | `src/app/services/whatsapp-request.service.ts` |
| Product quote UI | `src/app/components/product-details/*` |
| Custom design UI | `src/app/pages/custom-design/*` |
| WhatsApp API + save log | `server/src/whatsapp-request.js` |
| Catalogue merge (API) | `server/src/catalog.js` |
| Sitemap | `src/sitemap.xml` |

---

## 7. Change control (Phase 1)

While Phase 2 is not live:

1. **Shop phone / WhatsApp** — update `site-contact.ts` and `server` `WHATSAPP_NUMBER`.
2. **New SKUs** — Downloads import + `catalog:generate` + deploy (no code change unless categories change).
3. **Bump** `staticCatalog` query string in `catalog-api.config.ts` when shipping a new `products.json`.
4. **Do not** set `preferApi: true` unless the DB catalogue is intentionally maintained for non–asset-backed categories.

---

## 8. Acceptance checklist

- [ ] All routes in §2 load without console errors
- [ ] `npm run catalog:sanity` passes
- [ ] Product grid and detail images use `/assets/catalog/...` paths
- [ ] NNP129 (and other two-tone SKUs) show three yellow-gold views when files exist
- [ ] Product WhatsApp opens with SKU, metal, purity, image link
- [ ] Custom design upload returns share URL; file appears under `server/uploads/`
- [ ] Inquiry line appended to `server/data/whatsapp-inquiries.jsonl`
- [ ] `wa.me/918655431567` matches shop number on footer and contact page

*Document version: 2026-12-06 — Phase 1 frozen; Phase 2 roadmap documented.*