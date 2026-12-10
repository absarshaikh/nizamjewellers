# Product catalog (dynamic images)

## Quick start

1. Put images here:

```
src/assets/catalog/images/rings/
  ring-001-gold.png
  ring-001-wtgold.png
  ring-001-rsgold.png
  ring-001.jpg          ← optional thumbnail for listing
  ring-002-gold.png
  ...
```

2. For Nizam SKU packs in Downloads (bracelets, bangles, earrings, pendants), refresh images:

```bash
npm run catalog:import
npm run catalog:sync-docx
# Necklaces: Downloads/NECKLACES/NECKLACES/{NNK38,…} + NECKLACES.docx
```

3. Optimize images (resize + compress; keeps same filenames):

```bash
npm run catalog:optimize
# Or catalog + hero/product images under src/assets/images:
npm run images:optimize
```

Optional WebP conversion (smaller files; then regenerate JSON):

```bash
node scripts/optimize-catalog-images.mjs --webp
npm run catalog:generate
```

4. Generate JSON:

```bash
npm run catalog:generate
```

5. Refresh the app. Listing and detail pages read `products.json`.

## Naming rules

| Part | Example |
|------|---------|
| Category folder | `rings`, `bracelets`, `pendants`, `bangles`, `necklaces`, `earrings` (legacy: `lockets`, `chains`) |
| Product id | `ring-001`, `solitaire-halo` |
| Metal variants | `{id}-gold.png`, `{id}-wtgold.png`, `{id}-rsgold.png` (front / pres) |
| View variants | `{id}-pres-gold`, `{id}-side-wtgold`, `{id}-top-rsgold` (carousel) |
| Listing image | `{id}.jpg` or first pres / white-gold file |

**Do not use** workshop JPEGs with spec text on the photo (`IMG_*`, `*1000x1000*`, `*SIDE-D*`, etc.). Use clean renders like `NNBK55 SIDE-W.jpg` / `PRES-Y.png`. Import skips spec filenames; run `npm run catalog:purge-spec` to remove them from Downloads and refresh the catalog.

## API shape (same as `products.json`)

Each product can include:

- `metals`: `{ gold, wtgold, rsgold }` — front view per colour
- `views`: `{ gold: { pres, side, top }, wtgold: { … } }` — detail carousel
- Or flat `gallery`: `[{ metal, view, url }]` — normalized automatically in the app

Change the catalog URL in `src/app/config/catalog-api.config.ts` when your backend is live.

## Optional: edit JSON by hand

After generate, you can edit `products.json` to set `name`, `desc`, and `tag` per item.
Re-run `catalog:generate` only when you add/rename image files (it overwrites the `products` array).

## You do not need to send the folder to anyone

Keep images in this repo (or CI). Run the script locally whenever the folder changes.
