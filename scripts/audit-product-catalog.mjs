/**
 * Full catalog QA report: metadata, missing views, broken paths, spec filenames, text overlays.
 * Run: node scripts/audit-product-catalog.mjs
 *      node scripts/audit-product-catalog.mjs --write docs/catalog-audit-report.txt
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const src = path.join(root, 'src');
const imagesRoot = path.join(src, 'assets/catalog/images');
const productsFile = path.join(src, 'assets/catalog/products.json');

const WRITE = process.argv.includes('--write');
const OUT_PATH = path.join(root, 'docs/catalog-audit-report.txt');

const METALS = ['gold', 'wtgold', 'rsgold'];
const VIEWS = ['pres', 'side', 'top'];
const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

function isWorkshopSpecFilename(name) {
  const up = name.toUpperCase();
  if (/IMG_\d+/.test(up)) return true;
  if (/1000\s*X\s*1000/.test(up)) return true;
  if (/SIDE[-_\s]D\.|_SIDE[-_\s]D|D[-_]SIDE|TOP[-_\s]D|D[-_]TOP|PRES[-_\s]D|D[-_]PERS|PERS[-_\s]D/.test(up)) {
    return true;
  }
  return false;
}

async function hasWorkshopSpecOverlay(imagePath) {
  const img = sharp(imagePath);
  const { width: w, height: h } = await img.metadata();
  if (!w || !h) return false;

  const bw = Math.floor(w * 0.42);
  const bh = Math.floor(h * 0.45);
  const top = Math.floor(h * 0.48);
  async function region(left) {
    const { data } = await img
      .clone()
      .extract({ left, top, width: bw, height: bh })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    let dark = 0;
    let sum = 0;
    for (let i = 0; i < data.length; i++) {
      sum += data[i];
      if (data[i] < 120) dark++;
    }
    return { darkFrac: dark / data.length, mean: sum / data.length };
  }
  const br = await region(w - bw);
  const bl = await region(0);
  const delta = br.darkFrac - bl.darkFrac;
  return (
    br.mean > 235 &&
    br.darkFrac >= 0.025 &&
    br.darkFrac <= 0.12 &&
    delta >= 0.02 &&
    bl.darkFrac < 0.008
  );
}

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

function skuFromFilename(filename) {
  const base = filename.replace(IMAGE_EXT, '');
  const m = base.match(/^(n[a-z]+\d+)/i);
  return m ? m[1].toLowerCase() : null;
}

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (IMAGE_EXT.test(entry.name)) files.push(full);
  }
  return files;
}

function disksSkusWithViews() {
  const byId = new Map();
  for (const file of walk(imagesRoot)) {
    const name = path.basename(file);
    const id = skuFromFilename(name);
    if (!id) continue;
    if (!byId.has(id)) {
      byId.set(id, { pres: false, side: false, top: false, metals: new Set(), files: [] });
    }
    const row = byId.get(id);
    row.files.push(path.relative(imagesRoot, file));
    const up = name.toUpperCase();
    if (/PRES|PERS/.test(up)) row.pres = true;
    if (/SIDE/.test(up)) row.side = true;
    if (/TOP/.test(up)) row.top = true;
    if (/-GOLD\.|GOLD\./i.test(name) || /[-_]Y\./i.test(name)) row.metals.add('gold');
    if (/WTGOLD|[-_]W\./i.test(name)) row.metals.add('wtgold');
    if (/RSGOLD|[-_]R\./i.test(name)) row.metals.add('rsgold');
  }
  return byId;
}

function linesForProduct(p, disk) {
  const out = [];
  const metals = METALS.filter((m) => p.metals?.[m]);
  if (!metals.length) out.push('no metals in JSON');
  const viewSlots = [];
  for (const m of METALS) {
    for (const v of VIEWS) {
      if (p.views?.[m]?.[v]) viewSlots.push(`${m}/${v}`);
    }
  }
  if (!viewSlots.length && p.categoryId !== 'necklace') {
    out.push('no carousel views in JSON');
  }
  if (disk) {
    const missing = VIEWS.filter((v) => disk[v] && !METALS.some((m) => p.views?.[m]?.[v]));
    if (missing.length) {
      out.push(`files on disk suggest views ${missing.join(', ')} but JSON missing for all metals`);
    }
  }
  if (!p.image) out.push('missing listing image');
  return out;
}

const catalog = JSON.parse(fs.readFileSync(productsFile, 'utf8'));
const disk = disksSkusWithViews();
const report = [];

report.push(`Catalog audit — ${new Date().toISOString()}`);
report.push(`Products in products.json: ${catalog.products.length}`);
report.push(`Distinct SKUs on disk under catalog/images: ${disk.size}`);
report.push('');

const broken = [];
const specFilenameHits = [];
const overlayHits = [];
const productIssues = [];

for (const product of catalog.products) {
  const urls = collectUrls(product);
  const diskRow = disk.get(product.id);
  const meta = linesForProduct(product, diskRow);
  if (meta.length) {
    productIssues.push({ id: product.id, name: product.name, category: product.categoryId, issues: meta });
  }

  for (const url of urls) {
    const abs = resolveAsset(url);
    const base = path.basename(url);
    if (!fs.existsSync(abs)) {
      broken.push({ id: product.id, url });
      continue;
    }
    if (fs.statSync(abs).size === 0) broken.push({ id: product.id, url, empty: true });
    if (isWorkshopSpecFilename(base)) {
      specFilenameHits.push({ id: product.id, url, reason: 'filename' });
    }
  }
}

report.push('=== 1. Broken image paths (referenced in JSON, missing on disk) ===');
if (!broken.length) report.push('None.');
else {
  for (const b of broken) report.push(`  ${b.id}: ${b.url}`);
}
report.push('');

report.push('=== 2. Workshop spec filenames in JSON paths ===');
if (!specFilenameHits.length) report.push('None.');
else {
  for (const h of specFilenameHits) report.push(`  ${h.id}: ${h.url}`);
}
report.push('');

report.push('=== 3. Images with spec text overlay (pixel heuristic, slow) ===');
const urlSeen = new Set();
let scanned = 0;
for (const product of catalog.products) {
  for (const url of collectUrls(product)) {
    if (urlSeen.has(url)) continue;
    urlSeen.add(url);
    const abs = resolveAsset(url);
    if (!fs.existsSync(abs)) continue;
    scanned++;
    try {
      if (await hasWorkshopSpecOverlay(abs)) {
        overlayHits.push({ id: product.id, url });
      }
    } catch {
      /* skip */
    }
  }
}
report.push(`Scanned ${scanned} unique image files.`);
if (!overlayHits.length) report.push('None flagged.');
else {
  for (const h of overlayHits) report.push(`  ${h.id}: ${h.url}`);
}
report.push('');

report.push('=== 4. Per-product metadata / view gaps ===');
if (!productIssues.length) report.push('None.');
else {
  for (const row of productIssues) {
    report.push(`  ${row.id} (${row.category}) — ${row.name}`);
    for (const i of row.issues) report.push(`    - ${i}`);
  }
}
report.push('');

const inJson = new Set(catalog.products.map((p) => p.id));
const onDiskOnly = [...disk.keys()].filter((id) => !inJson.has(id)).sort();
const inJsonNoDisk = [...inJson].filter((id) => !disk.has(id)).sort();

report.push('=== 5. SKUs on disk but NOT in products.json ===');
report.push(onDiskOnly.length ? onDiskOnly.join(', ') : 'None.');
report.push('');

report.push('=== 6. products.json entries with NO files under catalog/images ===');
report.push(inJsonNoDisk.length ? inJsonNoDisk.join(', ') : 'None.');
report.push('');

report.push('=== 7. Partial carousel (metal has some views but not all three) ===');
let partialCount = 0;
for (const product of catalog.products) {
  for (const metal of METALS) {
    const v = product.views?.[metal];
    if (!v) continue;
    const have = VIEWS.filter((k) => v[k]);
    if (have.length === 0 || have.length === 3) continue;
    const miss = VIEWS.filter((k) => !v[k]);
    const d = disk.get(product.id);
    const diskHint =
      d && miss.some((m) => d[m])
        ? ` [disk has files for: ${miss.filter((m) => d[m]).join(', ')}]`
        : '';
    report.push(`  ${product.id} (${metal}): has ${have.join(', ')}; missing ${miss.join(', ')}${diskHint}`);
    partialCount++;
  }
}
if (!partialCount) report.push('None with 1–2 views only (when metal block exists).');

const text = report.join('\n');
console.log(text);
if (WRITE) {
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, text);
  console.log(`\nWrote ${path.relative(root, OUT_PATH)}`);
}