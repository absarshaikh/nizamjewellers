/**
 * Compare a master product folder (e.g. D:\Projects\Products) to the live catalog.
 * Run: node scripts/compare-products-folder.mjs
 *      node scripts/compare-products-folder.mjs --source "D:\Projects\Products"
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const productsJson = path.join(root, 'src/assets/catalog/products.json');
const imagesRoot = path.join(root, 'src/assets/catalog/images');

const sourceArg = process.argv.find((a) => a.startsWith('--source='));
const SOURCE_ROOT = sourceArg
  ? sourceArg.slice('--source='.length)
  : process.env.PRODUCTS_SOURCE ?? 'D:\\Projects\\Products';

const PACKS = [
  {
    label: 'bracelets',
    rel: ['BRACELETS', 'BRACELETS'],
    categoryId: 'bracelet',
    folder: 'bracelets',
    pattern: /^NNB\d+$/i,
  },
  {
    label: 'bangles',
    rel: ['BANGLES', 'BANGLES'],
    categoryId: 'bangle',
    folder: 'bangles',
    pattern: /^NNBK\d+$/i,
  },
  {
    label: 'earrings',
    rel: ['EARRINGS', 'EARRINGS'],
    categoryId: 'earring',
    folder: 'earrings',
    pattern: /^(NNE\d+|NAE\d+)$/i,
  },
  {
    label: 'pendants',
    rel: ['PENDANT', 'PENDANT'],
    categoryId: 'pendent',
    folder: 'pendants',
    pattern: /^(NNP\d+|NAP\d+)$/i,
  },
  {
    label: 'necklaces',
    rel: ['NECKLACES', 'NECKLACES'],
    categoryId: 'necklace',
    folder: 'necklaces',
    pattern: /^NNK\d+$/i,
  },
  {
    label: 'rings',
    rel: ['RINGS (1)', 'RINGS'],
    altRel: ['RINGS', 'RINGS'],
    categoryId: 'ring',
    folder: 'rings',
    pattern: /^(NAR\d+(?:-PEAR)?|NNR\d+)$/i,
  },
];

const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;
const EXCLUDED_CATALOG_IDS = new Set(['necklace-minimal', 'necklace-statement']);

function packSrc(pack) {
  const primary = path.join(SOURCE_ROOT, ...pack.rel);
  if (fs.existsSync(primary)) return primary;
  if (pack.altRel) {
    const alt = path.join(SOURCE_ROOT, ...pack.altRel);
    if (fs.existsSync(alt)) return alt;
  }
  return null;
}

function listSourceImages(skuDir) {
  if (!fs.existsSync(skuDir)) return [];
  return fs.readdirSync(skuDir).filter((n) => IMAGE_EXT.test(n) && !n.startsWith('.'));
}

function listCatalogFiles(id, folder) {
  const dir = path.join(imagesRoot, folder);
  if (!fs.existsSync(dir)) return [];
  const prefix = `${id.toLowerCase()}-`;
  const exact = `${id.toLowerCase()}.`;
  return fs
    .readdirSync(dir)
    .filter(
      (n) =>
        IMAGE_EXT.test(n) &&
        (n.toLowerCase().startsWith(prefix) ||
          n.toLowerCase() === `${id.toLowerCase()}${path.extname(n).toLowerCase()}` ||
          n.toLowerCase().startsWith(exact)),
    );
}

function collectUrls(product) {
  const urls = new Set();
  if (product.image) urls.add(product.image);
  for (const u of Object.values(product.metals ?? {})) if (u) urls.add(u);
  for (const byMetal of Object.values(product.views ?? {})) {
    for (const u of Object.values(byMetal ?? {})) if (u) urls.add(u);
  }
  return urls;
}

const catalog = JSON.parse(fs.readFileSync(productsJson, 'utf8'));
const byId = new Map(catalog.products.map((p) => [p.id, p]));

console.log(`Source: ${SOURCE_ROOT}`);
console.log(`Catalog: ${catalog.products.length} products, ${imagesRoot}\n`);

const missingFromCatalog = [];
const extraInCatalog = [];
const sourceOnlySkus = [];
const thinImports = [];
const brokenUrls = [];

for (const pack of PACKS) {
  const src = packSrc(pack);
  if (!src) {
    console.log(`[${pack.label}] source path missing under Products`);
    continue;
  }

  const skuDirs = fs
    .readdirSync(src, { withFileTypes: true })
    .filter((e) => e.isDirectory() && pack.pattern.test(e.name))
    .map((e) => e.name);

  const catalogIdsInCat = catalog.products
    .filter((p) => p.categoryId === pack.categoryId)
    .map((p) => p.id);

  for (const sku of skuDirs.sort()) {
    const id = sku.toLowerCase();
    if (EXCLUDED_CATALOG_IDS.has(id)) {
      console.log(`  skip ${sku} (excluded from live catalog)`);
      continue;
    }
    const srcCount = listSourceImages(path.join(src, sku)).length;
    const product = byId.get(id);
    if (!product) {
      missingFromCatalog.push({ id, label: pack.label, srcImages: srcCount });
      continue;
    }
    const catFiles = listCatalogFiles(id, pack.folder);
    if (catFiles.length === 0) {
      thinImports.push({ id, issue: 'no files in catalog folder', srcImages: srcCount });
    } else if (srcCount > catFiles.length) {
      thinImports.push({
        id,
        issue: `catalog ${catFiles.length} file(s), source ${srcCount} image(s) (${srcCount - catFiles.length} not imported)`,
        srcImages: srcCount,
        catFiles: catFiles.length,
      });
    }
    for (const url of collectUrls(product)) {
      const rel = url.replace(/^assets\//, '');
      const abs = path.join(root, 'src', 'assets', rel);
      if (!fs.existsSync(abs)) brokenUrls.push({ id, url });
    }
  }

  for (const id of catalogIdsInCat) {
    const skuUpper = id.replace(/-pear$/i, '-PEAR').toUpperCase();
    const found = skuDirs.some((s) => s.toLowerCase() === id);
    if (!found && !EXCLUDED_CATALOG_IDS.has(id)) {
      extraInCatalog.push({ id, label: pack.label, note: 'in JSON but no SKU folder in Products' });
    }
  }
}

console.log('=== 1. SKU folders in Products NOT in products.json ===');
if (!missingFromCatalog.length) console.log('None.');
else for (const m of missingFromCatalog) console.log(`  [${m.label}] ${m.id} (${m.srcImages} source images)`);

console.log('\n=== 2. products.json entries NOT in Products folder ===');
if (!extraInCatalog.length) console.log('None.');
else for (const e of extraInCatalog) console.log(`  [${e.label}] ${e.id} — ${e.note}`);

console.log('\n=== 3. Possible thin / mismatched imports ===');
if (!thinImports.length) console.log('None flagged (heuristic).');
else for (const t of thinImports) console.log(`  ${t.id}: ${t.issue}`);

console.log('\n=== 4. Broken image URLs in JSON ===');
if (!brokenUrls.length) console.log('None.');
else for (const b of brokenUrls) console.log(`  ${b.id}: ${b.url}`);

console.log('\n=== 5. Summary by category ===');
for (const pack of PACKS) {
  const src = packSrc(pack);
  if (!src) continue;
  const skus = fs
    .readdirSync(src, { withFileTypes: true })
    .filter((e) => e.isDirectory() && pack.pattern.test(e.name)).length;
  const inJson = catalog.products.filter((p) => p.categoryId === pack.categoryId).length;
  const match = skus;
  console.log(
    `  ${pack.label.padEnd(10)} Products folders: ${skus}  |  catalog: ${inJson}  |  ${inJson >= match ? 'OK' : 'GAP'}`,
  );
}

const hasIssues =
  missingFromCatalog.length || extraInCatalog.length || brokenUrls.length;
process.exit(hasIssues ? 1 : 0);