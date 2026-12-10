/**
 * Crop bottom workshop spec strip from catalog assets (white-field product shots).
 * Usage: node scripts/crop-catalog-spec-strip.mjs nap78
 *        node scripts/crop-catalog-spec-strip.mjs --dry-run nap78
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const imagesRoot = path.join(root, 'src/assets/catalog/images');

const DRY = process.argv.includes('--dry-run');
const skus = process.argv.filter((a) => !a.startsWith('--') && /\.mjs$/i.test(a) === false && !a.includes('node'));

/** Keep top fraction of frame (spec text usually sits on lower white band). */
const KEEP_HEIGHT_RATIO = Number(process.env.SPEC_CROP_KEEP_RATIO || 0.56);

const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

function walkSkuFiles(sku) {
  const prefix = `${sku.toLowerCase()}-`;
  const files = [];
  for (const dir of fs.readdirSync(imagesRoot, { withFileTypes: true })) {
    if (!dir.isDirectory()) continue;
    const folder = path.join(imagesRoot, dir.name);
    for (const name of fs.readdirSync(folder)) {
      if (!IMAGE_EXT.test(name)) continue;
      const low = name.toLowerCase();
      if (low.startsWith(prefix) || low === `${sku.toLowerCase()}${path.extname(name).toLowerCase()}`) {
        files.push(path.join(folder, name));
      }
    }
  }
  return files;
}

async function cropOne(filePath) {
  const img = sharp(filePath);
  const { width: w, height: h } = await img.metadata();
  if (!w || !h) return false;
  const cropH = Math.max(1, Math.floor(h * KEEP_HEIGHT_RATIO));
  if (cropH >= h - 2) return false;

  const out = await img
    .extract({ left: 0, top: 0, width: w, height: cropH })
    .png({ compressionLevel: 9, effort: 10 })
    .toBuffer();

  if (DRY) {
    console.log(`  would crop ${path.relative(root, filePath)}  h ${h} → ${cropH}`);
    return true;
  }
  const tmp = `${filePath}.crop-tmp`;
  fs.writeFileSync(tmp, out);
  const ext = path.extname(filePath).toLowerCase();
  if (ext !== '.png') {
    fs.renameSync(tmp, filePath.replace(/\.(jpe?g|webp)$/i, '.png'));
    if (filePath !== filePath.replace(/\.(jpe?g|webp)$/i, '.png')) fs.unlinkSync(filePath);
  } else {
    fs.renameSync(tmp, filePath);
  }
  console.log(`  cropped ${path.relative(root, filePath)}  h ${h} → ${cropH}`);
  return true;
}

if (!skus.length) {
  console.log('Usage: node scripts/crop-catalog-spec-strip.mjs <sku> [sku2...]');
  process.exit(1);
}

for (const sku of skus) {
  const files = walkSkuFiles(sku);
  console.log(`${sku}: ${files.length} file(s)`);
  for (const f of files) {
    await cropOne(f);
  }
}