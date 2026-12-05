/**
 * Compare Downloads SKU folders vs products.json views (gold / yellow).
 * Run: node scripts/audit-catalog-views.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const productsFile = path.join(root, 'src/assets/catalog/products.json');
const downloads = path.join(process.env.USERPROFILE ?? '', 'Downloads');

const PACKS = [
  { category: 'pendent', src: path.join(downloads, 'PENDANT', 'PENDANT'), pattern: /^(NNP\d+|NAP\d+)$/i },
  { category: 'earring', src: path.join(downloads, 'EARRINGS', 'EARRINGS'), pattern: /^(NNE\d+|NAE\d+)$/i },
  { category: 'bracelet', src: path.join(downloads, 'BRACELETS', 'BRACELETS'), pattern: /^NNB\d+$/i },
  { category: 'bangle', src: path.join(downloads, 'BANGLES', 'BANGLES'), pattern: /^NNBK\d+$/i },
];

const VIEWS = ['pres', 'side', 'top'];
const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

function sourceHints(dir, sku) {
  const files = fs.existsSync(dir)
    ? fs.readdirSync(dir).filter((n) => IMAGE_EXT.test(n))
    : [];
  const u = sku.toUpperCase();
  const hints = { pres: false, side: false, top: false };
  for (const f of files) {
    const up = f.toUpperCase();
    if (!up.includes(u)) continue;
    if (/PRES|PERS/.test(up)) hints.pres = true;
    if (/SIDE/.test(up)) hints.side = true;
    if (/TOP/.test(up)) hints.top = true;
  }
  return hints;
}

const catalog = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
const byId = new Map(catalog.products.map((p) => [p.id, p]));

const gaps = [];

for (const pack of PACKS) {
  if (!fs.existsSync(pack.src)) continue;
  const dirs = fs.readdirSync(pack.src, { withFileTypes: true }).filter((e) => e.isDirectory() && pack.pattern.test(e.name));
  for (const d of dirs) {
    const id = d.name.toLowerCase();
    const product = byId.get(id);
  const hints = sourceHints(path.join(pack.src, d.name), d.name);
    const goldViews = product?.views?.gold ?? {};
    const missing = VIEWS.filter((v) => hints[v] && !goldViews[v]);
    const missingInSource = VIEWS.filter((v) => !hints[v] && !goldViews[v]);
    if (!product) {
      gaps.push({ id, issue: 'missing from products.json' });
      continue;
    }
    if (missing.length) {
      gaps.push({ id, category: pack.category, missingInCatalog: missing, sourceHas: hints });
    }
  }
}

if (!gaps.length) {
  console.log('All SKUs with source angles have gold views in products.json');
} else {
  console.log('Gaps found:\n');
  for (const g of gaps) {
    if (g.issue) {
      console.log(`  ${g.id}: ${g.issue}`);
    } else {
      console.log(`  ${g.id}: source has ${JSON.stringify(g.sourceHas)} — missing in JSON: ${g.missingInCatalog.join(', ')}`);
    }
  }
}