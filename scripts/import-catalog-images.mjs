/**
 * Import SKU image packs from Downloads into src/assets/catalog/images/
 * Run: node scripts/import-catalog-images.mjs
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const downloads = path.join(process.env.USERPROFILE ?? '', 'Downloads');

const SOURCES = [
  {
    label: 'bracelets',
    src: path.join(downloads, 'BRACELETS', 'BRACELETS'),
    category: 'bracelet',
    dirPattern: /^NNB\d+$/i,
  },
  {
    label: 'bangles',
    src: path.join(downloads, 'BANGLES', 'BANGLES'),
    category: 'bangle',
    dirPattern: /^NNBK\d+$/i,
  },
  {
    label: 'earrings',
    src: path.join(downloads, 'EARRINGS', 'EARRINGS'),
    category: 'earring',
    dirPattern: /^(NNE\d+|NAE\d+)$/i,
  },
  {
    label: 'pendants',
    src: path.join(downloads, 'PENDANT', 'PENDANT'),
    category: 'pendent',
    dirPattern: /^(NNP\d+|NAP\d+)$/i,
  },
];

const DEST = {
  bracelet: path.join(root, 'src/assets/catalog/images/bracelets'),
  bangle: path.join(root, 'src/assets/catalog/images/bangles'),
  earring: path.join(root, 'src/assets/catalog/images/earrings'),
  pendent: path.join(root, 'src/assets/catalog/images/pendants'),
};

const METAL_LETTER = { Y: 'gold', W: 'wtgold', R: 'rsgold' };
const VIEW_KEYS = { PRES: 'pres', SIDE: 'side', TOP: 'top' };
const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

function listImages(dir) {
  return fs.readdirSync(dir).filter((n) => IMAGE_EXT.test(n) && !n.startsWith('.'));
}

function viewTokens(viewLabel) {
  return viewLabel === 'PRES' ? ['PRES', 'PERS'] : [viewLabel];
}

function caseInsensitiveFile(dir, filename) {
  const exact = path.join(dir, filename);
  if (fs.existsSync(exact)) return exact;
  const lower = filename.toLowerCase();
  const hit = listImages(dir).find((n) => n.toLowerCase() === lower);
  return hit ? path.join(dir, hit) : null;
}

/** `NNP129_PRES.jpg`, `NNP125_PERS.jpg` — treated as yellow gold. */
function legacyUnderscorePath(dir, sku, viewLabel) {
  for (const token of viewTokens(viewLabel)) {
    for (const ext of ['jpg', 'jpeg', 'png', 'webp']) {
      const hit = caseInsensitiveFile(dir, `${sku}_${token}.${ext}`);
      if (hit) return hit;
    }
  }
  return null;
}

function metalInName(upperName, letter) {
  const L = letter.toUpperCase();
  if (L === 'Y') {
    return (
      new RegExp(`${L}[._-][^A-Z0-9]|[-_]${L}\\.`, 'i').test(upperName) ||
      /[-_]Y$/i.test(upperName) ||
      new RegExp(`(PRES|PERS|SIDE|TOP)[-_]${L}[._-]`, 'i').test(upperName) ||
      new RegExp(`(PRES|PERS|SIDE|TOP)[-_]${L}\\.`, 'i').test(upperName) ||
      /[-_]W_Y|W_Y\./i.test(upperName)
    );
  }
  if (L === 'W') {
    return (
      new RegExp(`(PRES|PERS|SIDE|TOP)[-_]${L}[._-]`, 'i').test(upperName) ||
      new RegExp(`(PRES|PERS|SIDE|TOP)[-_]${L}\\.`, 'i').test(upperName) ||
      new RegExp(`[-_]${L}\\.`, 'i').test(upperName) ||
      /PRES-W_R|SIDE-W_R|TOP-W_R/i.test(upperName)
    );
  }
  if (L === 'R') {
    return (
      new RegExp(`(PRES|PERS|SIDE|TOP)[-_]${L}`, 'i').test(upperName) ||
      new RegExp(`[-_]${L}\\.`, 'i').test(upperName) ||
      /PRES-W_R|SIDE-W_R|TOP-W_R/i.test(upperName)
    );
  }
  return false;
}

function viewInName(upperName, viewLabel) {
  return viewTokens(viewLabel).some((t) => {
    if (upperName.includes(` ${t}-`) || upperName.includes(`_${t}.`)) return true;
    if (upperName.includes(`${t}-Y`) || upperName.includes(`${t}-W`) || upperName.includes(`${t}-R`))
      return true;
    if (new RegExp(`${t}[-_](Y|W|R)`, 'i').test(upperName)) return true;
    return false;
  });
}

function viewPath(dir, sku, viewLabel, letter) {
  const skuUpper = sku.toUpperCase();

  for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
    const standard = caseInsensitiveFile(dir, `${sku} ${viewLabel}-${letter}.${ext}`);
    if (standard) return standard;
  }

  if (letter === 'Y') {
    const legacy = legacyUnderscorePath(dir, sku, viewLabel);
    if (legacy) return legacy;
  }

  for (const name of listImages(dir)) {
    const upper = name.toUpperCase();
    if (!upper.includes(skuUpper)) continue;
    if (!viewInName(upper, viewLabel)) continue;
    if (!metalInName(upper, letter)) continue;
    return path.join(dir, name);
  }

  return null;
}

function skuDirs(src, pattern) {
  if (!fs.existsSync(src)) return [];
  return fs
    .readdirSync(src, { withFileTypes: true })
    .filter((e) => e.isDirectory() && pattern.test(e.name))
    .map((e) => ({ sku: e.name, dir: path.join(src, e.name) }));
}

function copyFile(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, fs.readFileSync(src));
}

function clearSkuOutputs(outDir, id) {
  if (!fs.existsSync(outDir)) return;
  for (const name of fs.readdirSync(outDir)) {
    if (name.startsWith(`${id}-`) || name === `${id}.jpg` || name === `${id}.jpeg` || name === `${id}.png`) {
      try {
        fs.unlinkSync(path.join(outDir, name));
      } catch {
        /* file may be open in dev server / IDE */
      }
    }
  }
}

function importSku({ sku, dir, category }) {
  const id = sku.toLowerCase();
  const outDir = DEST[category];
  clearSkuOutputs(outDir, id);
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
    const fallback = listImages(dir)[0];
    if (!fallback) return 0;
    const abs = path.join(dir, fallback);
    const ext = path.extname(fallback).toLowerCase();
    for (const metal of Object.values(METAL_LETTER)) {
      copyFile(abs, path.join(outDir, `${id}-${metal}${ext}`));
      copyFile(abs, path.join(outDir, `${id}-pres-${metal}${ext}`));
    }
    copyFile(abs, path.join(outDir, `${id}${ext}`));
    return 1;
  }

  const thumb =
    viewPath(dir, sku, 'PRES', 'Y') ??
    viewPath(dir, sku, 'PRES', 'W') ??
    viewPath(dir, sku, 'PRES', 'R') ??
    legacyUnderscorePath(dir, sku, 'PRES');
  if (thumb) {
    const ext = path.extname(thumb).toLowerCase();
    copyFile(thumb, path.join(outDir, `${id}${ext}`));
  }
  return copied;
}

const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const onlyLabels = onlyArg
  ? new Set(
      onlyArg
        .slice('--only='.length)
        .split(',')
        .map((s) => s.trim().toLowerCase()),
    )
  : null;

for (const pack of SOURCES) {
  if (onlyLabels && !onlyLabels.has(pack.label)) continue;
  const items = skuDirs(pack.src, pack.dirPattern);
  console.log(`\n${pack.label}: ${items.length} SKU folders`);
  for (const item of items) {
    const n = importSku({ ...item, category: pack.category });
    console.log(n ? `  OK ${item.sku} (${n} files)` : `  SKIP ${item.sku}`);
  }
}