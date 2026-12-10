/**
 * Build nested catalog tree: DATA → category → SKU → images + details
 * Run: npm run catalog:tree
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const productsFile =
  process.env.PRODUCTS_IN?.trim() ||
  path.join(root, 'src/assets/catalog/products.json');
const outFile =
  process.env.CATALOG_TREE_OUT?.trim() ||
  path.join(root, 'src/assets/catalog/product-tree.json');

const CATEGORY_KEYS = {
  ring: 'RINGS',
  bracelet: 'BRACELETS',
  bangle: 'BANGLES',
  pendent: 'PENDANTS',
  necklace: 'NECKLACES',
  earring: 'EARRINGS',
};

const VIEW_LABELS = { pres: 'Front view', side: 'Side view', top: 'Top view' };
const METAL_LABELS = { gold: 'Yellow gold', wtgold: 'White gold', rsgold: 'Rose gold' };

function specLines(desc) {
  if (!desc) return {};
  const lines = desc.split('\n').map((l) => l.trim()).filter(Boolean);
  const details = {};
  for (const line of lines) {
    const idx = line.indexOf(':');
    if (idx > 0 && idx < 40) {
      details[line.slice(0, idx).trim()] = line.slice(idx + 1).trim();
    }
  }
  return details;
}

function imagesForProduct(product) {
  const images = [];
  const views = product.views ?? {};
  for (const [metal, byView] of Object.entries(views)) {
    for (const [view, url] of Object.entries(byView ?? {})) {
      if (!url) continue;
      images.push({
        image: url,
        details: {
          view: VIEW_LABELS[view] ?? view,
          metal: METAL_LABELS[metal] ?? metal,
          sku: product.tag ?? product.id.toUpperCase(),
          name: product.name,
        },
      });
    }
  }
  if (images.length === 0 && product.image) {
    images.push({
      image: product.image,
      details: {
        view: 'Listing',
        sku: product.tag ?? product.id.toUpperCase(),
        name: product.name,
        ...specLines(product.desc),
      },
    });
  }
  return images;
}

const catalog = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
const DATA = {};

for (const product of catalog.products ?? []) {
  const key = CATEGORY_KEYS[product.categoryId];
  if (!key) continue;
  if (!DATA[key]) DATA[key] = [];

  const storyIdx = product.desc?.indexOf('\n\n');
  const specBlock =
    storyIdx >= 0 ? product.desc.slice(0, storyIdx) : product.desc?.split('\n').filter((l) => l.includes(':')).join('\n');

  DATA[key].push({
    sku: product.tag ?? product.id.toUpperCase(),
    id: product.id,
    name: product.name,
    desc: product.desc,
    imageDetails: specLines(specBlock),
    images: imagesForProduct(product),
  });
}

for (const key of Object.keys(DATA)) {
  DATA[key].sort((a, b) => String(a.sku).localeCompare(String(b.sku)));
}

fs.writeFileSync(outFile, JSON.stringify({ DATA }, null, 2) + '\n', 'utf8');
console.log('Wrote', outFile);
for (const [k, list] of Object.entries(DATA)) {
  console.log(`  ${k}: ${list.length} SKUs`);
}