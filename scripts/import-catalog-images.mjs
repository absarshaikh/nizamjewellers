/**
 * Import SKU image packs from Downloads into src/assets/catalog/images/
 * Run: node scripts/import-catalog-images.mjs
 *      node scripts/import-catalog-images.mjs --source=D:\Projects\Products
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { hasSpecText } from './lib/spec-text-detect.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const sourceArg = process.argv.find((a) => a.startsWith('--source='));
const productsRoot = sourceArg
  ? sourceArg.slice('--source='.length)
  : process.env.PRODUCTS_SOURCE?.trim() ||
    path.join(process.env.USERPROFILE ?? '', 'Downloads');

const SOURCES = [
  {
    label: 'bracelets',
    src: path.join(productsRoot, 'BRACELETS', 'BRACELETS'),
    category: 'bracelet',
    dirPattern: /^NNB\d+$/i,
  },
  {
    label: 'bangles',
    src: path.join(productsRoot, 'BANGLES', 'BANGLES'),
    category: 'bangle',
    dirPattern: /^NNBK\d+$/i,
  },
  {
    label: 'earrings',
    src: path.join(productsRoot, 'EARRINGS', 'EARRINGS'),
    category: 'earring',
    dirPattern: /^(NNE\d+|NAE\d+)$/i,
  },
  {
    label: 'pendants',
    src: path.join(productsRoot, 'PENDANT', 'PENDANT'),
    category: 'pendent',
    dirPattern: /^(NNP\d+|NAP\d+)$/i,
  },
  {
    label: 'rings',
    src: path.join(productsRoot, 'RINGS (1)', 'RINGS'),
    altSrc: path.join(productsRoot, 'RINGS', 'RINGS'),
    category: 'ring',
    dirPattern: /^(NAR\d+(?:-PEAR)?|NNR\d+)$/i,
  },
  {
    label: 'necklaces',
    src: path.join(productsRoot, 'NECKLACES', 'NECKLACES'),
    category: 'necklace',
    dirPattern: /^NNK\d+$/i,
  },
];

/** SKUs excluded from import (removed from live catalog). */
const EXCLUDED_SKUS = new Set([]);

const DEST = {
  bracelet: path.join(root, 'src/assets/catalog/images/bracelets'),
  bangle: path.join(root, 'src/assets/catalog/images/bangles'),
  earring: path.join(root, 'src/assets/catalog/images/earrings'),
  pendent: path.join(root, 'src/assets/catalog/images/pendants'),
  ring: path.join(root, 'src/assets/catalog/images/rings'),
  necklace: path.join(root, 'src/assets/catalog/images/necklaces'),
};

const METAL_LETTER = { Y: 'gold', W: 'wtgold', R: 'rsgold' };
const VIEW_KEYS = { PRES: 'pres', SIDE: 'side', TOP: 'top' };
const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

/** Workshop camera exports with SKU/spec text on the photo — use `NNB54 SIDE-W.jpg` style instead. */
function isWorkshopSpecFilename(name) {
  const up = name.toUpperCase();
  if (/IMG_\d+/.test(up)) return true;
  if (/1000\s*X\s*1000/.test(up)) return true;
  if (
    /SIDE[-_\s]D|PRES[-_\s]W[-_\s]D|TOP[-_\s]D|D[-_]SIDE|D[-_]TOP|PERS[-_]D|D[-_]PERS|PRES[-_\s]D/.test(
      up,
    )
  ) {
    return true;
  }
  if (/1000\s*X\s*1000|_Z_D/i.test(up)) return true;
  if (/\sD\s*\.|\sD\s*\(/i.test(name)) return true;
  return false;
}

/** Lower is better when picking among several source files. */
function sourceFileRank(name) {
  if (isWorkshopSpecFilename(name)) return 1000;
  let score = 0;
  if (/\sD[\s.(]/i.test(name)) score += 100;
  if (/\.jpe?g$/i.test(name)) score += 5;
  return score;
}

function pickBestSource(names) {
  const eligible = names.filter((n) => sourceFileRank(n) < 1000);
  if (!eligible.length) return null;
  return eligible.sort((a, b) => sourceFileRank(a) - sourceFileRank(b))[0];
}

const MAX_IMPORT_BYTES = 25 * 1024 * 1024;

function listImages(dir) {
  return fs.readdirSync(dir).filter((n) => {
    if (!IMAGE_EXT.test(n) || n.startsWith('.')) return false;
    if (isWorkshopSpecFilename(n)) return false;
    const full = path.join(dir, n);
    try {
      if (fs.statSync(full).size > MAX_IMPORT_BYTES) return false;
    } catch {
      return false;
    }
    return true;
  });
}

function viewTokens(viewLabel) {
  if (viewLabel === 'PRES') return ['PRES', 'PERS', 'PRS'];
  return [viewLabel];
}

function imageSkuCodes(sku) {
  const base = sku.replace(/-PEAR$/i, '');
  const codes = new Set([base.toUpperCase(), sku.toUpperCase()]);
  const nnr = base.match(/^NNR(\d+)$/i);
  if (nnr) codes.add(`NR${nnr[1]}`);
  const nnk = base.match(/^NNK(\d+)$/i);
  if (nnk) codes.add(`NK${nnk[1]}`);
  return [...codes];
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
      new RegExp(`(PRES|PERS|PRS|SIDE|TOP)[-_]${L}[._-]`, 'i').test(upperName) ||
      new RegExp(`(PRES|PERS|PRS|SIDE|TOP)[-_]${L}\\.`, 'i').test(upperName) ||
      new RegExp(`(PRES|PERS|PRS|SIDE|TOP)\\s+${L}(?:\\.|\\s|$)`, 'i').test(upperName) ||
      new RegExp(`\\s${L}\\s+TOP`, 'i').test(upperName) ||
      /[-_]W_Y|W_Y\./i.test(upperName)
    );
  }
  if (L === 'W') {
    return (
      new RegExp(`(PRES|PERS|SIDE|TOP)[-_]${L}[._-]`, 'i').test(upperName) ||
      new RegExp(`(PRES|PERS|SIDE|TOP)[-_]${L}\\.`, 'i').test(upperName) ||
      new RegExp(`[-_]${L}\\.`, 'i').test(upperName) ||
      new RegExp(`\\s${L}\\s+TOP`, 'i').test(upperName) ||
      /PRES-W_R|SIDE-W_R|TOP-W_R/i.test(upperName)
    );
  }
  if (L === 'R') {
    return (
      new RegExp(`(PRES|PERS|SIDE|TOP)[-_]${L}`, 'i').test(upperName) ||
      new RegExp(`[-_]${L}\\.`, 'i').test(upperName) ||
      new RegExp(`\\s${L}\\s+TOP`, 'i').test(upperName) ||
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
    if (t === 'TOP' && upperName.includes('TOP FULL')) return true;
    return false;
  });
}

/** `NNK39-Y.png`, `NK44 Y.png` — front render without PRES in the filename. */
function presMetalFlatPath(dir, sku, letter) {
  const L = letter.toUpperCase();
  for (const code of imageSkuCodes(sku)) {
    for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
      for (const filename of [`${code}-${L}.${ext}`, `${code} ${L}.${ext}`, `${code}_${L}.${ext}`]) {
        const hit = caseInsensitiveFile(dir, filename);
        if (hit) return hit;
      }
    }
  }
  return null;
}

function viewPath(dir, sku, viewLabel, letter) {
  const codes = imageSkuCodes(sku);
  const fileSku = sku.replace(/-PEAR$/i, '');

  if (viewLabel === 'PRES') {
    const flat = presMetalFlatPath(dir, sku, letter);
    if (flat) return flat;
  }

  for (const code of codes) {
    for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
      const standard = caseInsensitiveFile(dir, `${code} ${viewLabel}-${letter}.${ext}`);
      if (standard) return standard;
    }
  }

  for (const code of codes) {
    for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
      const spaced = caseInsensitiveFile(dir, `${code} ${viewLabel} ${letter}.${ext}`);
      if (spaced) return spaced;
    }
  }

  if (letter === 'Y') {
    const legacy = legacyUnderscorePath(dir, fileSku, viewLabel);
    if (legacy) return legacy;
  }

  const candidates = [];
  for (const name of listImages(dir)) {
    const upper = name.toUpperCase();
    if (!codes.some((c) => upper.includes(c))) continue;
    if (!viewInName(upper, viewLabel)) continue;
    if (!metalInName(upper, letter)) continue;
    candidates.push(name);
  }
  const best = pickBestSource(candidates);
  return best ? path.join(dir, best) : null;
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
  const buf = fs.readFileSync(src);
  let lastErr;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      fs.writeFileSync(dest, buf);
      return;
    } catch (err) {
      lastErr = err;
      if (attempt < 3) {
        Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 250 * (attempt + 1));
      }
    }
  }
  throw lastErr;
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

const textChecks = new Map();
const skippedForText = [];

async function isTextFree(src) {
  if (!textChecks.has(src)) {
    const flagged = await hasSpecText(src).catch(() => false);
    if (flagged) skippedForText.push(path.relative(productsRoot, src));
    textChecks.set(src, !flagged);
  }
  return textChecks.get(src);
}

async function cleanViewPath(dir, sku, viewLabel, letter) {
  const src = viewPath(dir, sku, viewLabel, letter);
  return src && (await isTextFree(src)) ? src : null;
}

async function importSku({ sku, dir, category }) {
  const id = sku.toLowerCase();
  if (EXCLUDED_SKUS.has(id)) {
    console.log(`  SKIP ${sku} (excluded)`);
    return 0;
  }
  const outDir = DEST[category];
  clearSkuOutputs(outDir, id);
  let copied = 0;

  for (const [viewLabel, viewKey] of Object.entries(VIEW_KEYS)) {
    for (const [letter, metal] of Object.entries(METAL_LETTER)) {
      const src = await cleanViewPath(dir, sku, viewLabel, letter);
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
    let abs = null;
    for (const name of listImages(dir)) {
      if (await isTextFree(path.join(dir, name))) {
        abs = path.join(dir, name);
        break;
      }
    }
    if (!abs) return 0;
    const fallback = path.basename(abs);
    const ext = path.extname(fallback).toLowerCase();
    for (const metal of Object.values(METAL_LETTER)) {
      copyFile(abs, path.join(outDir, `${id}-${metal}${ext}`));
      copyFile(abs, path.join(outDir, `${id}-pres-${metal}${ext}`));
    }
    copyFile(abs, path.join(outDir, `${id}${ext}`));
    return 1;
  }

  const legacyPres = legacyUnderscorePath(dir, sku, 'PRES');
  const thumb =
    (await cleanViewPath(dir, sku, 'PRES', 'Y')) ??
    (await cleanViewPath(dir, sku, 'PRES', 'W')) ??
    (await cleanViewPath(dir, sku, 'PRES', 'R')) ??
    (legacyPres && (await isTextFree(legacyPres)) ? legacyPres : null);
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
  const src = fs.existsSync(pack.src) ? pack.src : pack.altSrc;
  if (!src || !fs.existsSync(src)) {
    console.warn(`\n${pack.label}: source folder missing`);
    continue;
  }
  const items = skuDirs(src, pack.dirPattern);
  console.log(`\n${pack.label}: ${items.length} SKU folders`);
  for (const item of items) {
    const n = await importSku({ ...item, category: pack.category });
    console.log(n ? `  OK ${item.sku} (${n} files)` : `  SKIP ${item.sku}`);
  }
}

if (skippedForText.length) {
  console.log(`\nSkipped ${skippedForText.length} source photo(s) with text on the image:`);
  for (const f of skippedForText) console.log(`  ${f}`);
}