/**
 * Resize and compress files under src/assets/catalog/images (in place).
 * Keeps filenames/extensions so products.json paths stay valid.
 *
 * Usage:
 *   node scripts/optimize-catalog-images.mjs           # optimize
 *   node scripts/optimize-catalog-images.mjs --dry-run # report only
 *   node scripts/optimize-catalog-images.mjs --webp    # PNG/JPEG → WebP (then run catalog:generate)
 *   node scripts/optimize-catalog-images.mjs --only=rings,earrings
 *   node scripts/optimize-catalog-images.mjs --root src/assets/images
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';
import { CATALOG_IMAGE_FOLDERS } from './catalog-image-folders.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');

function resolveImagesRoot() {
  const rootArg = process.argv.find((a) => a.startsWith('--root='));
  if (rootArg) {
    const rel = rootArg.slice('--root='.length);
    return path.resolve(root, rel);
  }
  return path.join(root, 'src/assets/catalog/images');
}

const imagesRoot = resolveImagesRoot();

const onlyArg = process.argv.find((a) => a.startsWith('--only='));
const onlyFolders = onlyArg
  ? new Set(
      onlyArg
        .slice('--only='.length)
        .split(',')
        .map((s) => s.trim().toLowerCase())
        .filter(Boolean),
    )
  : null;

const ARGS = new Set(process.argv.slice(2));
const DRY_RUN = ARGS.has('--dry-run');
const TO_WEBP = ARGS.has('--webp');

/** Long edge for carousel / detail (enough for retina product pages). */
const MAX_PX = Number(process.env.CATALOG_IMG_MAX_PX || 1280);
const JPEG_QUALITY = Number(process.env.CATALOG_JPEG_QUALITY || 82);
const WEBP_QUALITY = Number(process.env.CATALOG_WEBP_QUALITY || 82);
const MIN_SAVING_RATIO = 0.02;

const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;
const CONCURRENCY = 2;

function walk(dir, files = []) {
  if (!fs.existsSync(dir)) return files;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, files);
    else if (IMAGE_EXT.test(entry.name)) files.push(full);
  }
  return files;
}

function formatBytes(n) {
  if (n >= 1e9) return `${(n / 1e9).toFixed(2)} GB`;
  if (n >= 1e6) return `${(n / 1e6).toFixed(2)} MB`;
  if (n >= 1e3) return `${(n / 1e3).toFixed(1)} KB`;
  return `${n} B`;
}

async function optimizeOne(filePath) {
  const before = fs.statSync(filePath).size;
  const ext = path.extname(filePath).toLowerCase();

  let pipeline = sharp(filePath, { failOn: 'none' }).rotate();
  const meta = await pipeline.metadata();
  if (!meta.width || !meta.height) {
    return { filePath, before, after: before, skipped: 'unreadable' };
  }

  if (meta.width > MAX_PX || meta.height > MAX_PX) {
    pipeline = pipeline.resize(MAX_PX, MAX_PX, {
      fit: 'inside',
      withoutEnlargement: true,
    });
  }

  const useWebp = TO_WEBP && /\.(png|jpe?g)$/i.test(ext);
  let outBuffer;
  let destPath = filePath;

  if (useWebp) {
    destPath = filePath.replace(/\.(png|jpe?g)$/i, '.webp');
    outBuffer = await pipeline
      .webp({ quality: WEBP_QUALITY, effort: 4 })
      .toBuffer();
  } else if (ext === '.jpg' || ext === '.jpeg') {
    outBuffer = await pipeline
      .jpeg({ quality: JPEG_QUALITY, mozjpeg: true })
      .toBuffer();
  } else if (ext === '.webp') {
    outBuffer = await pipeline
      .webp({ quality: WEBP_QUALITY, effort: 4 })
      .toBuffer();
  } else if (ext === '.png') {
    const hasAlpha = meta.hasAlpha;
    outBuffer = await pipeline
      .png({
        compressionLevel: 9,
        palette: !hasAlpha,
        quality: 90,
        effort: 10,
      })
      .toBuffer();
  } else {
    return { filePath, before, after: before, skipped: 'ext' };
  }

  const after = outBuffer.length;
  const saving = 1 - after / before;
  if (saving < MIN_SAVING_RATIO && destPath === filePath) {
    return { filePath, before, after: before, skipped: 'small-gain' };
  }

  if (!DRY_RUN) {
    const tmp = `${destPath}.opt-tmp`;
    fs.writeFileSync(tmp, outBuffer);
    if (destPath !== filePath) {
      fs.renameSync(tmp, destPath);
      fs.unlinkSync(filePath);
    } else {
      fs.renameSync(tmp, destPath);
    }
  }

  return { filePath: destPath, before, after, skipped: false };
}

async function runPool(files, worker) {
  const results = [];
  let index = 0;

  async function next() {
    while (index < files.length) {
      const i = index++;
      try {
        results[i] = await worker(files[i]);
      } catch (err) {
        results[i] = {
          filePath: files[i],
          before: fs.statSync(files[i]).size,
          after: fs.statSync(files[i]).size,
          skipped: 'error',
          error: err.message,
        };
      }
    }
  }

  await Promise.all(
    Array.from({ length: Math.min(CONCURRENCY, files.length) }, next),
  );
  return results;
}

let files = walk(imagesRoot);
if (onlyFolders?.size) {
  files = files.filter((filePath) => {
    const rel = path.relative(imagesRoot, filePath);
    const folder = rel.split(path.sep)[0]?.toLowerCase() ?? '';
    return onlyFolders.has(folder);
  });
}

const folderHint = onlyFolders?.size
  ? ` [${[...onlyFolders].join(', ')}]`
  : '';
console.log(
  `${DRY_RUN ? '[dry-run] ' : ''}Optimizing ${files.length} images${folderHint} (max ${MAX_PX}px)` +
    (TO_WEBP ? ', converting PNG/JPEG → WebP' : ''),
);
if (onlyFolders?.size && files.length === 0) {
  console.warn(
    `No files matched --only. Folders: ${CATALOG_IMAGE_FOLDERS.join(', ')}`,
  );
}

const results = await runPool(files, optimizeOne);

let beforeSum = 0;
let afterSum = 0;
let changed = 0;
let removedOld = 0;

for (const r of results) {
  beforeSum += r.before;
  afterSum += r.after ?? r.before;
  if (!r.skipped) {
    changed++;
    if (r.filePath !== r.before && r.before) {
      /* webp path tracked via filePath */
    }
  }
}

for (const r of results) {
  if (r.skipped && r.skipped !== 'small-gain') continue;
  if (!r.skipped) {
    const pct = ((1 - r.after / r.before) * 100).toFixed(1);
    if (r.after < r.before * 0.9) {
      console.log(
        `  ${path.relative(root, r.filePath)}  ${formatBytes(r.before)} → ${formatBytes(r.after)} (−${pct}%)`,
      );
    }
  }
}

console.log('');
console.log(
  `Total: ${formatBytes(beforeSum)} → ${formatBytes(afterSum)} (−${((1 - afterSum / beforeSum) * 100).toFixed(1)}%)`,
);
const errors = results.filter((r) => r.skipped === 'error');
console.log(`Updated ${changed} of ${files.length} files.`);
if (errors.length) {
  console.log(`Failed ${errors.length} files (re-run to retry):`);
  for (const e of errors.slice(0, 10)) {
    console.log(`  ${path.relative(root, e.filePath)}: ${e.error}`);
  }
}
if (TO_WEBP && !DRY_RUN) {
  console.log('Run: npm run catalog:generate');
}
if (DRY_RUN) {
  console.log('Re-run without --dry-run to apply.');
}