/**
 * Flags products whose metal fallbacks point at missing legacy assets/images/product/* files.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const src = path.join(root, 'src');
const productsFile = path.join(src, 'assets/catalog/products.json');
const legacyDir = path.join(src, 'assets/images/product');

const catalog = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
const warnings = [];

for (const p of catalog.products) {
  const metals = Object.keys(p.metals ?? {});
  const views = p.views?.gold && Object.keys(p.views.gold).length >= 2;
  if (views || metals.length >= 2) continue;

  for (const metal of ['gold', 'wtgold', 'rsgold']) {
    const legacy = path.join(legacyDir, `${p.id}-${metal}.png`);
    const legacyJpg = path.join(legacyDir, `${p.id}-${metal}.jpg`);
    if (!fs.existsSync(legacy) && !fs.existsSync(legacyJpg)) {
      warnings.push(`${p.id}: only ${metals.join(',') || 'listing'} — no legacy ${metal}`);
    }
  }
}

if (!warnings.length) {
  console.log('OK — single-metal SKUs either have multi-view gold or legacy fallbacks.');
} else {
  console.log('Single-metal catalog SKUs (white/rose use gold gallery fallback in app):\n');
  for (const w of warnings.slice(0, 40)) console.log(`  ${w}`);
  if (warnings.length > 40) console.log(`  … +${warnings.length - 40} more`);
}