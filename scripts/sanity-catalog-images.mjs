/**
 * Verify every image URL in products.json exists on disk.
 * Run: node scripts/sanity-catalog-images.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const src = path.join(root, 'src');
const productsFile = path.join(src, 'assets/catalog/products.json');

function collectUrls(product) {
  const urls = new Set();
  if (product.image) urls.add(product.image);
  for (const url of Object.values(product.metals ?? {})) {
    if (url) urls.add(url);
  }
  for (const byMetal of Object.values(product.views ?? {})) {
    for (const url of Object.values(byMetal ?? {})) {
      if (url) urls.add(url);
    }
  }
  return [...urls];
}

function resolveAsset(assetPath) {
  const rel = assetPath.replace(/^assets\//, '');
  return path.join(src, 'assets', rel);
}

const catalog = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
const broken = [];
let urlCount = 0;

for (const product of catalog.products) {
  for (const url of collectUrls(product)) {
    urlCount++;
    const abs = resolveAsset(url);
    if (!fs.existsSync(abs)) {
      const stat = fs.existsSync(abs) ? null : 'missing';
      broken.push({ id: product.id, name: product.name, url, abs, stat });
      continue;
    }
    const size = fs.statSync(abs).size;
    if (size === 0) {
      broken.push({ id: product.id, name: product.name, url, abs, stat: 'empty' });
    }
  }
}

console.log(`Checked ${urlCount} URLs across ${catalog.products.length} products.\n`);

if (!broken.length) {
  console.log('OK — all catalog image paths resolve to non-empty files.');
  process.exit(0);
}

const byProduct = new Map();
for (const b of broken) {
  if (!byProduct.has(b.id)) byProduct.set(b.id, []);
  byProduct.get(b.id).push(b);
}

console.log(`BROKEN: ${broken.length} missing/empty file(s) on ${byProduct.size} product(s):\n`);
for (const [id, items] of [...byProduct.entries()].sort()) {
  console.log(`  ${id} (${items[0].name})`);
  for (const i of items) {
    console.log(`    [${i.stat}] ${i.url}`);
  }
}
process.exit(1);