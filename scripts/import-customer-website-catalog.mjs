/**
 * Import catalogue copy + images from the customer's static site repo
 * (catalog.js + photos/).
 *
 *   node scripts/import-customer-website-catalog.mjs
 *   node scripts/import-customer-website-catalog.mjs --source=C:\path\to\nizam-jewellers-website
 */

import fs from 'fs';
import path from 'path';
import vm from 'vm';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const sourceArg = process.argv.find((a) => a.startsWith('--source='));
const websiteRoot = sourceArg
  ? sourceArg.slice('--source='.length)
  : path.join(
      process.env.USERPROFILE ?? '',
      'Downloads',
      'nizam-jewellers-website',
      'nizam-jewellers-website',
    );

const catalogJsPath = path.join(websiteRoot, 'catalog.js');
const photosDir = path.join(websiteRoot, 'photos');
const imagesRoot = path.join(root, 'src/assets/catalog/images');
const productsFile = path.join(root, 'src/assets/catalog/products.json');
const overridesFile = path.join(root, 'src/assets/catalog/product-overrides.json');

const CAT_TO_CATEGORY_ID = {
  rings: 'ring',
  bracelets: 'bracelet',
  bangles: 'bangle',
  necklaces: 'necklace',
  chain: 'necklace',
  earrings: 'earring',
  pendants: 'pendent',
};

const CAT_TO_FOLDER = {
  rings: 'rings',
  bracelets: 'bracelets',
  bangles: 'bangles',
  necklaces: 'necklaces',
  chain: 'necklaces',
  earrings: 'earrings',
  pendants: 'pendents',
};

/** Customer metal letter → Angular metal key */
const METAL_FROM_CODE = {
  y: 'gold',
  w: 'wtgold',
  r: 'rsgold',
  wy: 'wygold',
  wr: 'wrgold',
  tt: 'ttgold',
};

const LISTING_METAL_ORDER = [
  'gold',
  'wygold',
  'wtgold',
  'wrgold',
  'rsgold',
  'ttgold',
];

const VIEW_ALIASES = {
  pres: 'pres',
  pres1: 'pres',
  pres2: 'pres',
  top: 'top',
  top1: 'top',
  top2: 'top',
  side: 'side',
  side2: 'side',
  main: 'pres',
  full: 'side',
};

const VIEW_PRIORITY = {
  pres: ['pres', 'pres1', 'pres2', 'main'],
  top: ['top', 'top1', 'top2'],
  side: ['side', 'side2', 'full'],
};

function toPosix(p) {
  return p.split(path.sep).join('/');
}

function assetPath(absPath) {
  return toPosix(path.relative(path.join(root, 'src'), absPath));
}

function loadCustomerCatalog() {
  if (!fs.existsSync(catalogJsPath)) {
    throw new Error(`Missing catalog.js at ${catalogJsPath}`);
  }
  let src = fs.readFileSync(catalogJsPath, 'utf8');
  src = src.replace(/window\./g, 'exports.');
  const sandbox = { exports: {} };
  vm.runInNewContext(src, sandbox);
  if (!sandbox.exports.CATALOG?.length) {
    throw new Error('Failed to parse window.CATALOG from catalog.js');
  }
  return {
    catalog: sandbox.exports.CATALOG,
    photos: sandbox.exports.PHOTOS ?? {},
    pack: sandbox.exports.PACK ?? {},
  };
}

function buildDescription(item) {
  const specLines = (item.specs ?? []).map(([k, v]) => `${k}: ${v}`);
  const story = (item.desc ?? '').trim();
  if (specLines.length && story) {
    return `${specLines.join('\n')}\n\n${story}`;
  }
  if (specLines.length) return specLines.join('\n');
  return story;
}

function productTag(id) {
  return id.replace(/-/g, '').toUpperCase();
}

function normalizeViewKey(rawView) {
  const v = String(rawView).toLowerCase();
  return VIEW_ALIASES[v] ?? null;
}

function pickListingImage(views, metals) {
  for (const metal of LISTING_METAL_ORDER) {
    const layer = views[metal];
    if (layer?.pres) return layer.pres;
    if (layer?.top) return layer.top;
    if (layer?.side) return layer.side;
    if (metals[metal]) return metals[metal];
  }
  return '';
}

function unpackFromPack(packIndex, relPath, destAbs) {
  const key = relPath.replace(/^\//, '');
  const entry = packIndex[key] ?? packIndex[`photos/${path.basename(relPath)}`];
  if (!entry) return false;
  const [bundleRel, offset, length] = entry;
  const bundlePath = path.join(websiteRoot, bundleRel);
  if (!fs.existsSync(bundlePath)) return false;
  const buf = Buffer.alloc(length);
  const fd = fs.openSync(bundlePath, 'r');
  try {
    fs.readSync(fd, buf, 0, length, offset);
  } finally {
    fs.closeSync(fd);
  }
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  fs.writeFileSync(destAbs, buf);
  return true;
}

function copyPhoto(relPath, destAbs, packIndex) {
  const src = path.join(websiteRoot, relPath);
  const srcAlt = path.join(photosDir, path.basename(relPath));
  const from = fs.existsSync(src) ? src : fs.existsSync(srcAlt) ? srcAlt : null;
  fs.mkdirSync(path.dirname(destAbs), { recursive: true });
  if (from) {
    fs.copyFileSync(from, destAbs);
    return { ok: true, from };
  }
  if (unpackFromPack(packIndex, relPath, destAbs)) {
    return { ok: true, from: `pack:${relPath}` };
  }
  return { ok: false, reason: 'missing', from: relPath };
}

function importProductImages(id, categoryFolder, photoRows, packIndex) {
  const destFolder = path.join(imagesRoot, categoryFolder);
  const views = {};
  const metals = {};
  const rawBySlot = new Map();

  for (const row of photoRows) {
    const [metalCode, viewRaw, relPath] = row;
    const metal = METAL_FROM_CODE[String(metalCode).toLowerCase()];
    const view = normalizeViewKey(viewRaw);
    if (!metal || !view) continue;

    const slotKey = `${metal}:${view}`;
    const prev = rawBySlot.get(slotKey);
    if (prev) {
      const prevRank = VIEW_PRIORITY[view].indexOf(String(prev.viewRaw).toLowerCase());
      const nextRank = VIEW_PRIORITY[view].indexOf(String(viewRaw).toLowerCase());
      if (nextRank >= 0 && prevRank >= 0 && nextRank >= prevRank) {
        continue;
      }
    }
    rawBySlot.set(slotKey, { metal, view, viewRaw, relPath });
  }

  const missing = [];
  for (const { metal, view, relPath } of rawBySlot.values()) {
    const destName = `${id}-${view}-${metal}.jpg`;
    const destAbs = path.join(destFolder, destName);
    const copied = copyPhoto(relPath, destAbs, packIndex);
    if (!copied.ok) {
      missing.push(relPath);
      continue;
    }
    const url = assetPath(destAbs);
    if (!views[metal]) views[metal] = {};
    views[metal][view] = url;
    if (view === 'pres' || !metals[metal]) {
      metals[metal] = url;
    }
  }

  return { views, metals, missing };
}

function defaultCategories() {
  const existing = fs.existsSync(productsFile)
    ? JSON.parse(fs.readFileSync(productsFile, 'utf8')).categories
    : [];
  if (existing?.length) return existing;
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

function main() {
  console.log(`Source: ${websiteRoot}`);
  const { catalog, photos, pack } = loadCustomerCatalog();

  const products = [];
  let copied = 0;
  const allMissing = [];

  for (const item of catalog) {
    const id = item.id;
    const categoryId = CAT_TO_CATEGORY_ID[item.cat] ?? 'ring';
    const folder = CAT_TO_FOLDER[item.cat] ?? 'rings';
    const photoRows = photos[id] ?? [];
    const { views, metals, missing } = importProductImages(
      id,
      folder,
      photoRows,
      pack,
    );
    allMissing.push(...missing.map((m) => `${id}: ${m}`));

    const product = {
      id,
      categoryId,
      name: item.name,
      desc: buildDescription(item),
      image: pickListingImage(views, metals),
      tag: productTag(id),
    };
    if (Object.keys(metals).length) product.metals = metals;
    if (Object.keys(views).length) product.views = views;

    if (!product.image) {
      console.warn(`WARN: no listing image for ${id}`);
    }
    copied += Object.values(views).reduce(
      (n, layer) => n + Object.keys(layer).length,
      0,
    );
    products.push(product);
  }

  products.sort((a, b) => a.id.localeCompare(b.id));

  const payload = {
    version: 1,
    generatedAt: new Date().toISOString(),
    categories: defaultCategories(),
    products,
  };

  const json = JSON.stringify(payload, null, 2);
  try {
    const tmp = `${productsFile}.new`;
    fs.writeFileSync(tmp, json, 'utf8');
    fs.renameSync(tmp, productsFile);
  } catch {
    fs.writeFileSync(productsFile, json, 'utf8');
  }

  const overrides = fs.existsSync(overridesFile)
    ? JSON.parse(fs.readFileSync(overridesFile, 'utf8'))
    : {};
  for (const p of products) {
    overrides[p.id] = {
      ...(overrides[p.id] ?? {}),
      name: p.name,
      desc: p.desc,
      tag: p.tag,
    };
  }
  fs.writeFileSync(overridesFile, JSON.stringify(overrides, null, 2), 'utf8');

  console.log(`Wrote ${products.length} products → ${toPosix(path.relative(root, productsFile))}`);
  console.log(`Image slots copied: ${copied}`);
  if (allMissing.length) {
    console.log(`Missing source photos: ${allMissing.length}`);
    allMissing.slice(0, 20).forEach((line) => console.log(`  ${line}`));
  }
}

main();