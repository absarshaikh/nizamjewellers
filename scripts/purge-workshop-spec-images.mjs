/**
 * Remove workshop photos with spec text burned into the image (IMG_* / 1000x1000_D_*).
 *
 * - Skips these filenames on future imports (see import-catalog-images.mjs)
 * - Deletes matching source files under Downloads SKU folders
 * - Deletes catalog assets that match filename pattern OR pixel heuristic
 * - Regenerates products.json
 *
 * Usage:
 *   node scripts/purge-workshop-spec-images.mjs           # dry run
 *   node scripts/purge-workshop-spec-images.mjs --apply
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { spawnSync } from 'child_process';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const imagesRoot = path.join(root, 'src/assets/catalog/images');
const downloads = path.join(process.env.USERPROFILE ?? '', 'Downloads');
const APPLY = process.argv.includes('--apply');
const SKIP_IMPORT = process.argv.includes('--skip-import');

const SOURCE_ROOTS = [
  path.join(downloads, 'BRACELETS', 'BRACELETS'),
  path.join(downloads, 'BANGLES', 'BANGLES'),
  path.join(downloads, 'EARRINGS', 'EARRINGS'),
  path.join(downloads, 'PENDANT', 'PENDANT'),
];

const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

/** Filenames from workshop cameras / spec sheets — never import. */
export function isWorkshopSpecFilename(name) {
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
  if (/\sD\s*\.|\sD\s*\(/i.test(name)) return true;
  return false;
}

/** Bottom-right spec strip (e.g. STY : NBK 55) on an otherwise white field. */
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

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (IMAGE_EXT.test(entry.name)) files.push(full);
  }
  return files;
}

function collectDownloadsSpecFiles() {
  const hits = [];
  for (const base of SOURCE_ROOTS) {
    if (!fs.existsSync(base)) continue;
    for (const skuDir of fs.readdirSync(base, { withFileTypes: true })) {
      if (!skuDir.isDirectory()) continue;
      const dir = path.join(base, skuDir.name);
      for (const name of fs.readdirSync(dir)) {
        if (!IMAGE_EXT.test(name)) continue;
        if (isWorkshopSpecFilename(name)) hits.push(path.join(dir, name));
      }
    }
  }
  return hits;
}

async function collectCatalogSpecFiles() {
  const hits = [];
  for (const file of walk(imagesRoot)) {
    const base = path.basename(file);
    if (isWorkshopSpecFilename(base)) {
      hits.push({ file, reason: 'filename' });
      continue;
    }
    const isViewAsset =
      /-(pres|side|top)-/i.test(base) ||
      /-(pres|side|top)\./i.test(base) ||
      /\b(PRES|SIDE|TOP)\b/i.test(base);
    if (!isViewAsset) continue;
    try {
      if (await hasWorkshopSpecOverlay(file)) hits.push({ file, reason: 'spec-overlay' });
    } catch {
      /* unreadable image */
    }
  }
  return hits;
}

function unlinkIfApply(file, label) {
  const rel = path.relative(root, file);
  if (!APPLY) {
    console.log(`  would delete [${label}] ${rel}`);
    return;
  }
  try {
    fs.unlinkSync(file);
    console.log(`  deleted [${label}] ${rel}`);
  } catch (err) {
    console.warn(`  could not delete ${rel}: ${err.message}`);
  }
}

async function main() {
  console.log(APPLY ? 'Applying purge…' : 'Dry run (pass --apply to delete)…\n');

  const dl = collectDownloadsSpecFiles();
  console.log(`Downloads workshop spec files: ${dl.length}`);
  for (const f of dl) unlinkIfApply(f, 'downloads');

  const cat = await collectCatalogSpecFiles();
  console.log(`\nCatalog assets to remove: ${cat.length}`);
  for (const { file, reason } of cat) unlinkIfApply(file, reason);

  if (APPLY) {
    console.log('\nRegenerating products.json…');
    const gen = spawnSync(process.execPath, ['scripts/generate-product-catalog.mjs'], {
      cwd: root,
      stdio: 'inherit',
    });
    if (gen.status !== 0) process.exit(gen.status ?? 1);

    if (!SKIP_IMPORT) {
      console.log('\nRe-import catalog from Downloads (skips spec filenames)…');
      const imp = spawnSync(process.execPath, ['scripts/import-catalog-images.mjs'], {
        cwd: root,
        stdio: 'inherit',
      });
      if (imp.status !== 0) process.exit(imp.status ?? 1);
    }

    spawnSync(process.execPath, ['scripts/generate-product-catalog.mjs'], {
      cwd: root,
      stdio: 'inherit',
    });
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});