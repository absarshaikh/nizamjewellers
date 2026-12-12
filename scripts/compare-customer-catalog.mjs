/**
 * Compare customer catalog.js vs src/assets/catalog/products.json
 *
 *   node scripts/compare-customer-catalog.mjs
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

const productsFile = path.join(root, 'src/assets/catalog/products.json');

const CAT_TO_CATEGORY_ID = {
  rings: 'ring',
  bracelets: 'bracelet',
  bangles: 'bangle',
  necklaces: 'necklace',
  chain: 'necklace',
  earrings: 'earring',
  pendants: 'pendent',
};

const METAL_FROM_CODE = {
  y: 'gold',
  w: 'wtgold',
  r: 'rsgold',
  wy: 'wygold',
  wr: 'wrgold',
  tt: 'ttgold',
};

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

function loadCustomer() {
  const catalogJsPath = path.join(websiteRoot, 'catalog.js');
  let src = fs.readFileSync(catalogJsPath, 'utf8').replace(/window\./g, 'exports.');
  const sandbox = { exports: {} };
  vm.runInNewContext(src, sandbox);
  return {
    catalog: sandbox.exports.CATALOG ?? [],
    photos: sandbox.exports.PHOTOS ?? {},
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

function normalizeView(raw) {
  return VIEW_ALIASES[String(raw).toLowerCase()] ?? null;
}

function expectedMetals(photos, id) {
  const rows = photos[id] ?? [];
  const set = new Set();
  for (const [code] of rows) {
    const metal = METAL_FROM_CODE[String(code).toLowerCase()];
    if (metal) set.add(metal);
  }
  return [...set].sort();
}

function actualMetals(product) {
  const keys = new Set([
    ...Object.keys(product.metals ?? {}),
    ...Object.keys(product.views ?? {}),
  ]);
  return [...keys].sort();
}

/** Slots after import dedupe rules (one winner per metal:view). */
function expectedSlotsAfterImport(photos, id) {
  const VIEW_PRIORITY = {
    pres: ['pres', 'pres1', 'pres2', 'main'],
    top: ['top', 'top1', 'top2'],
    side: ['side', 'side2', 'full'],
  };
  const rawBySlot = new Map();
  for (const row of photos[id] ?? []) {
    const [metalCode, viewRaw] = row;
    const metal = METAL_FROM_CODE[String(metalCode).toLowerCase()];
    const view = normalizeView(viewRaw);
    if (!metal || !view) continue;
    const slotKey = `${metal}:${view}`;
    const prev = rawBySlot.get(slotKey);
    if (prev) {
      const prevRank = VIEW_PRIORITY[view].indexOf(
        String(prev.viewRaw).toLowerCase(),
      );
      const nextRank = VIEW_PRIORITY[view].indexOf(
        String(viewRaw).toLowerCase(),
      );
      if (nextRank >= 0 && prevRank >= 0 && nextRank >= prevRank) continue;
    }
    rawBySlot.set(slotKey, { viewRaw });
  }
  return new Set([...rawBySlot.keys()].sort());
}

function actualSlots(product) {
  const slots = new Set();
  for (const [metal, layer] of Object.entries(product.views ?? {})) {
    for (const view of Object.keys(layer ?? {})) {
      slots.add(`${metal}:${view}`);
    }
  }
  return slots;
}

/** Customer cards use the first row in PHOTOS (not metal priority). */
function customerListingBasename(photos, id) {
  const row = photos[id]?.[0];
  if (!row?.[2]) return null;
  return path.basename(row[2]);
}

function angularListingBasename(product) {
  const url = product.image ?? '';
  return path.basename(url);
}

/** Same pixel file after import renames (y→gold, main→pres, pres1→pres, etc.). */
function normalizeListingBasename(name) {
  if (!name) return '';
  return name
    .replace(/-pres1-/g, '-pres-')
    .replace(/-pres2-/g, '-pres-')
    .replace(/-top1-/g, '-top-')
    .replace(/-top2-/g, '-top-')
    .replace(/-side2-/g, '-side-')
    .replace(/-main-/g, '-pres-')
    .replace(/-full-/g, '-side-')
    .replace(/-(gold|wtgold|rsgold|wygold|wrgold|ttgold)\./i, '.')
    .replace(/-(y|w|r|wy|wr|tt)\./i, '.');
}

function main() {
  const { catalog, photos } = loadCustomer();
  const angular = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
  const products = angular.products ?? [];
  const byId = new Map(products.map((p) => [p.id, p]));

  const custIds = catalog.map((c) => c.id);
  const angIds = products.map((p) => p.id);
  const missingInAng = custIds.filter((id) => !byId.has(id));
  const extraInAng = angIds.filter(
    (id) => !catalog.find((c) => c.id === id),
  );

  const issues = [];

  for (const item of catalog) {
    const p = byId.get(item.id);
    if (!p) {
      issues.push({ id: item.id, type: 'missing_product' });
      continue;
    }

    const expCat = CAT_TO_CATEGORY_ID[item.cat] ?? 'ring';
    if (p.categoryId !== expCat) {
      issues.push({
        id: item.id,
        type: 'category',
        customerCat: item.cat,
        expected: expCat,
        actual: p.categoryId,
      });
    }

    if ((p.name ?? '').trim() !== (item.name ?? '').trim()) {
      issues.push({
        id: item.id,
        type: 'name',
        expected: item.name,
        actual: p.name,
      });
    }

    const expTag = productTag(item.id);
    if ((p.tag ?? '') !== expTag) {
      issues.push({
        id: item.id,
        type: 'tag',
        expected: expTag,
        actual: p.tag,
      });
    }

    const expDesc = buildDescription(item);
    if ((p.desc ?? '').trim() !== expDesc.trim()) {
      issues.push({
        id: item.id,
        type: 'description',
        hint: 'desc/spec text differs from catalog.js',
      });
    }

    const em = expectedMetals(photos, item.id);
    const am = actualMetals(p);
    if (em.join(',') !== am.join(',')) {
      issues.push({
        id: item.id,
        type: 'metal_keys',
        expected: em,
        actual: am,
      });
    }

    const expSlots = expectedSlotsAfterImport(photos, item.id);
    const actSlots = actualSlots(p);
    const missingSlots = [...expSlots].filter((s) => !actSlots.has(s));
    const extraSlots = [...actSlots].filter((s) => !expSlots.has(s));
    if (missingSlots.length || extraSlots.length) {
      issues.push({
        id: item.id,
        type: 'view_slots',
        missing: missingSlots,
        extra: extraSlots,
      });
    }

    if (!(photos[item.id]?.length)) {
      issues.push({ id: item.id, type: 'no_customer_photos' });
    }
  }

  const byType = {};
  for (const i of issues) {
    byType[i.type] = (byType[i.type] ?? 0) + 1;
  }

  console.log(`Customer source: ${websiteRoot}`);
  console.log(`Customer products: ${catalog.length}`);
  console.log(`Angular products:  ${products.length}`);
  console.log(`Missing in Angular:  ${missingInAng.length}`);
  if (missingInAng.length) console.log(`  ${missingInAng.join(', ')}`);
  console.log(`Extra in Angular:    ${extraInAng.length}`);
  if (extraInAng.length) console.log(`  ${extraInAng.join(', ')}`);
  console.log(`Issues found:        ${issues.length}`);
  console.log('By type:', byType);

  const thumbDrift = [];
  for (const item of catalog) {
    const p = byId.get(item.id);
    if (!p) continue;
    const cust = customerListingBasename(photos, item.id);
    const ang = angularListingBasename(p);
    if (!cust || !ang) continue;
    if (normalizeListingBasename(cust) === normalizeListingBasename(ang)) {
      continue;
    }
    const firstCode = photos[item.id]?.[0]?.[0];
    thumbDrift.push({
      id: item.id,
      customerFirstFile: cust,
      customerFirstMetalCode: firstCode,
      customerFirstView: photos[item.id]?.[0]?.[1],
      angularListingFile: ang,
    });
  }

  if (thumbDrift.length) {
    console.log(
      `\nListing thumbnail drift (first PHOTOS row vs Angular product.image, after normalizing names): ${thumbDrift.length}`,
    );
    for (const t of thumbDrift) {
      console.log(JSON.stringify(t));
    }
  } else {
    console.log('\nListing thumbnails match customer first PHOTOS row.');
  }

  if (issues.length) {
    console.log('\nDetails:');
    for (const i of issues) {
      console.log(JSON.stringify(i));
    }
    process.exitCode = 1;
  } else if (thumbDrift.length) {
    console.log(
      '\nCatalog fields OK; see listing thumbnail drift above (display-only).',
    );
  } else {
    console.log('\nOK — catalog data matches customer catalog.js for all products.');
  }
}

main();