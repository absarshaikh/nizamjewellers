/**
 * Copy bracelet/bangle renders from Downloads into catalog image folders.
 * PRES|SIDE|TOP + Y|W|R → {id}-{view}-{metal}.ext (e.g. nnb35-side-wtgold.jpg).
 * Legacy listing: {id}-gold|wtgold|rsgold from PRES angles.
 *
 * Run: node scripts/import-bracelet-bangle-images.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

const BRACELET_SRC = path.join(
  process.env.USERPROFILE ?? '',
  'Downloads',
  'BRACELETS',
  'BRACELETS',
);
const BANGLE_SRC = path.join(
  process.env.USERPROFILE ?? '',
  'Downloads',
  'BANGLES',
  'BANGLES',
);

const DEST = {
  bracelet: path.join(root, 'src/assets/catalog/images/bracelets'),
  bangle: path.join(root, 'src/assets/catalog/images/bangles'),
};

const METAL_LETTER = {
  Y: 'gold',
  W: 'wtgold',
  R: 'rsgold',
};

const VIEW_KEYS = {
  PRES: 'pres',
  SIDE: 'side',
  TOP: 'top',
};

const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

function viewPath(dir, sku, viewLabel, letter) {
  for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
    const name = `${sku} ${viewLabel}-${letter}.${ext}`;
    const full = path.join(dir, name);
    if (fs.existsSync(full)) return full;
  }
  const entries = fs.readdirSync(dir);
  const loose = entries.find((name) => {
    if (!IMAGE_EXT.test(name)) return false;
    const upper = name.toUpperCase();
    return (
      upper.includes(sku.toUpperCase()) &&
      upper.includes(viewLabel) &&
      upper.includes(`-${letter}.`)
    );
  });
  return loose ? path.join(dir, loose) : null;
}

function skuDirs(src, pattern) {
  if (!fs.existsSync(src)) {
    console.warn('Missing source:', src);
    return [];
  }
  return fs
    .readdirSync(src, { withFileTypes: true })
    .filter((e) => e.isDirectory() && pattern.test(e.name))
    .map((e) => ({ sku: e.name, dir: path.join(src, e.name) }));
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(src, dest);
}

function importSku({ sku, dir, category }) {
  const id = sku.toLowerCase();
  const outDir = DEST[category];
  let copied = 0;

  for (const [viewLabel, viewKey] of Object.entries(VIEW_KEYS)) {
    for (const [letter, metal] of Object.entries(METAL_LETTER)) {
      const src = viewPath(dir, sku, viewLabel, letter);
      if (!src) continue;
      const ext = path.extname(src).toLowerCase();
      copyFile(src, path.join(outDir, `${id}-${viewKey}-${metal}${ext}`));
      copied++;
      if (viewKey === 'pres') {
        copyFile(src, path.join(outDir, `${id}-${metal}${ext}`));
      }
    }
  }

  if (copied === 0) {
    const fallback = fs
      .readdirSync(dir)
      .find((n) => IMAGE_EXT.test(n) && !n.startsWith('.'));
    if (fallback) {
      const abs = path.join(dir, fallback);
      const ext = path.extname(fallback).toLowerCase();
      for (const metal of Object.values(METAL_LETTER)) {
        copyFile(abs, path.join(outDir, `${id}-${metal}${ext}`));
        copyFile(abs, path.join(outDir, `${id}-pres-${metal}${ext}`));
      }
      copyFile(abs, path.join(outDir, `${id}${ext}`));
      return 1;
    }
    return 0;
  }

  const thumb =
    viewPath(dir, sku, 'PRES', 'W') ??
    viewPath(dir, sku, 'PRES', 'Y') ??
    viewPath(dir, sku, 'PRES', 'R');
  if (thumb) {
    const ext = path.extname(thumb).toLowerCase();
    copyFile(thumb, path.join(outDir, `${id}${ext}`));
  }

  return copied;
}

function main() {
  const bracelets = skuDirs(BRACELET_SRC, /^NNB\d+$/i);
  const bangles = skuDirs(BANGLE_SRC, /^NNBK\d+$/i);

  console.log(`Bracelets: ${bracelets.length}, Bangles: ${bangles.length}`);

  for (const item of bracelets) {
    const n = importSku({ ...item, category: 'bracelet' });
    console.log(n ? `OK ${item.sku}` : `SKIP ${item.sku} (no images)`);
  }
  for (const item of bangles) {
    const n = importSku({ ...item, category: 'bangle' });
    console.log(n ? `OK ${item.sku}` : `SKIP ${item.sku} (no images)`);
  }
}

main();