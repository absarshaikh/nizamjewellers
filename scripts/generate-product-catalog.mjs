/**
 * Scans src/assets/catalog/images and writes src/assets/catalog/products.json
 *
 * Folder layout (recommended):
 *   src/assets/catalog/images/rings/ring-001-gold.png
 *   src/assets/catalog/images/rings/ring-001-wtgold.png
 *   src/assets/catalog/images/rings/ring-001-rsgold.png
 *   src/assets/catalog/images/rings/ring-001.jpg   (optional listing thumb)
 *
 * Metal suffixes: -gold, -wtgold, -rsgold (front/pres listing)
 * View suffixes: -pres-gold, -side-wtgold, -top-rsgold (carousel)
 * Category folder → categoryId: rings→ring, bracelets→bracelet, pendants→pendent, bangles→bangle, necklaces→necklace, earrings→earring
 *
 * Run: npm run catalog:generate
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const imagesRoot = path.join(root, 'src/assets/catalog/images');
const outFile =
  process.env.CATALOG_OUT?.trim() ||
  path.join(root, 'src/assets/catalog/products.json');
const overridesFile =
  process.env.OVERRIDES_IN?.trim() ||
  path.join(root, 'src/assets/catalog/product-overrides.json');
const baselineFile = path.join(
  root,
  'src/assets/catalog/catalog-baseline-products.json',
);

const CATEGORY_MAP = {
  rings: 'ring',
  ring: 'ring',
  bracelets: 'bracelet',
  bracelet: 'bracelet',
  pendants: 'pendent',
  pendant: 'pendent',
  lockets: 'pendent',
  locket: 'pendent',
  bangles: 'bangle',
  bangle: 'bangle',
  necklaces: 'necklace',
  necklace: 'necklace',
  chains: 'necklace',
  chain: 'necklace',
  earrings: 'earring',
  earring: 'earring',
};

const METAL_SUFFIX = {
  gold: 'gold',
  wtgold: 'wtgold',
  rsgold: 'rsgold',
  wygold: 'wygold',
  wrgold: 'wrgold',
  ttgold: 'ttgold',
};

/** Products removed from the live catalog (no regenerate / baseline merge). */
const EXCLUDED_PRODUCT_IDS = new Set(['necklace-minimal', 'necklace-statement']);

const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;
const METAL_PATTERN = /^(.+)-(gold|wtgold|rsgold|wygold|wrgold|ttgold)$/i;
const VIEW_METAL_PATTERN =
  /^(.+)-(pres|side|top)-(gold|wtgold|rsgold|wygold|wrgold|ttgold)$/i;

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function assetPath(absPath) {
  const rel = path.relative(path.join(root, 'src'), absPath);
  return toPosix(rel);
}

function humanName(id) {
  return id
    .split('-')
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (IMAGE_EXT.test(entry.name)) files.push(full);
  }
  return files;
}

function categoryFromPath(filePath) {
  const rel = path.relative(imagesRoot, filePath);
  const folder = rel.split(path.sep)[0]?.toLowerCase() ?? '';
  return CATEGORY_MAP[folder] ?? 'ring';
}

function ensureProduct(products, id, categoryId) {
  if (!products.has(id)) {
    products.set(id, {
      id,
      categoryId,
      name: humanName(id),
      desc: '',
      image: '',
      metals: {},
      views: {},
    });
  }
  return products.get(id);
}

function ensureViews(product, metalKey) {
  if (!product.views[metalKey]) {
    product.views[metalKey] = {};
  }
  return product.views[metalKey];
}

function buildCatalog() {
  const files = walk(imagesRoot);
  const products = new Map();

  for (const file of files) {
    const base = path.basename(file, path.extname(file));
    const viewMatch = base.match(VIEW_METAL_PATTERN);

    if (viewMatch) {
      const id = viewMatch[1];
      const viewKey = viewMatch[2].toLowerCase();
      const metalKey = METAL_SUFFIX[viewMatch[3].toLowerCase()];
      if (!metalKey) continue;

      const categoryId = categoryFromPath(file);
      const p = ensureProduct(products, id, categoryId);
      const url = assetPath(file);
      ensureViews(p, metalKey)[viewKey] = url;
      if (viewKey === 'pres') {
        p.metals[metalKey] = url;
        if (!p.image || metalKey === 'gold') {
          p.image = url;
        }
      } else if (!p.metals[metalKey]) {
        p.metals[metalKey] = url;
      }
      continue;
    }

    const metalMatch = base.match(METAL_PATTERN);

    if (metalMatch) {
      const id = metalMatch[1];
      const metalKey = METAL_SUFFIX[metalMatch[2].toLowerCase()];
      if (!metalKey) continue;

      const categoryId = categoryFromPath(file);
      const p = ensureProduct(products, id, categoryId);
      const url = assetPath(file);
      p.metals[metalKey] = url;
      ensureViews(p, metalKey).pres = ensureViews(p, metalKey).pres ?? url;
      if (!p.image || metalKey === 'gold') {
        p.image = url;
      }
      continue;
    }

    const id = base;
    const categoryId = categoryFromPath(file);
    const p = ensureProduct(products, id, categoryFromPath(file));
    p.image = assetPath(file);
  }

  const list = [...products.values()].sort((a, b) => a.id.localeCompare(b.id));

  const DISPLAY_VIEW_ORDER = ['top', 'side', 'pres'];
  const METAL_ORDER = [
    'gold',
    'wygold',
    'wtgold',
    'wrgold',
    'rsgold',
    'ttgold',
  ];

  const pickDisplayForMetal = (views, metals, metal) => {
    const layer = views?.[metal];
    if (layer) {
      for (const viewKey of DISPLAY_VIEW_ORDER) {
        if (layer[viewKey]) return layer[viewKey];
      }
    }
    return metals?.[metal] ?? '';
  };

  for (const p of list) {
    const metals = { ...p.metals };
    for (const metal of METAL_ORDER) {
      const url = pickDisplayForMetal(p.views, p.metals, metal);
      if (url) metals[metal] = url;
    }
    p.metals = metals;
    p.image =
      pickDisplayForMetal(p.views, p.metals, 'gold') ||
      pickDisplayForMetal(p.views, p.metals, 'wtgold') ||
      pickDisplayForMetal(p.views, p.metals, 'rsgold') ||
      p.image;
    if (Object.keys(p.metals).length === 0) delete p.metals;
    if (p.views && Object.keys(p.views).length === 0) delete p.views;
    else if (p.views) {
      for (const metal of Object.keys(p.views)) {
        if (Object.keys(p.views[metal]).length === 0) delete p.views[metal];
      }
      if (Object.keys(p.views).length === 0) delete p.views;
    }
  }

  const overrides = fs.existsSync(overridesFile)
    ? JSON.parse(fs.readFileSync(overridesFile, 'utf8'))
    : {};

  for (const p of list) {
    const o = overrides[p.id];
    if (o) {
      if (o.name) p.name = o.name;
      if (o.desc) p.desc = o.desc;
      if (o.tag) p.tag = o.tag;
      if (o.image) p.image = o.image;
    }
  }

  return list.filter((p) => p.image);
}

function defaultCategories() {
  return [
    {
      id: 'ring',
      name: 'Ring',
      desc: '',
      image: 'assets/images/product/ring.jpg',
    },
    {
      id: 'bracelet',
      name: 'Bracelet',
      desc: 'Diamond bracelets in 14K gold — articulated brilliance from the Nizam workshop collection.',
      image: 'assets/catalog/images/bracelets/nnb35-pres-gold.jpg',
    },
    {
      id: 'pendent',
      name: 'Pendants',
      desc: 'Diamond pendants in 14K gold — from heirloom halos to two-tone contemporary silhouettes.',
      image: 'assets/catalog/images/pendants/nnp131.png',
    },
    {
      id: 'bangle',
      name: 'Bangle',
      desc: 'Hinged kadas and bangles — channel-set stones, jaali galleries, and royal silhouettes.',
      image: 'assets/catalog/images/bangles/nnbk31-pres-gold.jpg',
    },
    {
      id: 'necklace',
      name: 'Necklace',
      desc: 'Diamond necklaces in 14K gold — tennis lines, link chains, and statement strands from the Nizam workshop collection.',
      image: 'assets/catalog/images/necklaces/nnk38.png',
    },
    {
      id: 'earring',
      name: 'Earring',
      desc: 'Diamond earrings — hoops, drops, and studs crafted in 14K gold from the Nizam workshop collection.',
      image: 'assets/catalog/images/earrings/nne74-side-gold.png',
    },
  ];
}

const fromImages = buildCatalog();
const baseline = fs.existsSync(baselineFile)
  ? JSON.parse(fs.readFileSync(baselineFile, 'utf8'))
  : [];
const mergedById = new Map();
for (const p of baseline) {
  mergedById.set(p.id, p);
}
for (const p of fromImages) {
  mergedById.set(p.id, p);
}
const products = [...mergedById.values()]
  .filter((p) => !EXCLUDED_PRODUCT_IDS.has(p.id))
  .sort((a, b) => a.id.localeCompare(b.id));

const payload = {
  version: 1,
  generatedAt: new Date().toISOString(),
  categories: defaultCategories(),
  products,
};

fs.mkdirSync(path.dirname(outFile), { recursive: true });
// Write-then-rename: Windows dev server / IDE handles can block opening products.json directly.
const tmpFile = `${outFile}.new`;
fs.writeFileSync(tmpFile, JSON.stringify(payload, null, 2), 'utf8');
fs.renameSync(tmpFile, outFile);

console.log(`Wrote ${products.length} products → ${toPosix(path.relative(root, outFile))}`);
if (products.length === 0) {
  console.log(
    'No images found. Add files under src/assets/catalog/images/<category>/ e.g. rings/ring-001-gold.png',
  );
}
