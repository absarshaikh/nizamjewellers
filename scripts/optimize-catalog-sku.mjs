/** Quick optimize: node scripts/optimize-catalog-sku.mjs nap78 nnp129 */
import fs from 'fs';
import path from 'path';
import sharp from 'sharp';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const imagesRoot = path.join(root, 'src/assets/catalog/images');
const ids = process.argv.slice(2).map((s) => s.toLowerCase());
const IMAGE_EXT = /\.(png|jpe?g|webp)$/i;

async function optimize(file) {
  const before = fs.statSync(file).size;
  const ext = path.extname(file).toLowerCase();
  let pipeline = sharp(file).rotate().resize(1280, 1280, {
    fit: 'inside',
    withoutEnlargement: true,
  });
  const buf =
    ext === '.png'
      ? await pipeline
          .png({ compressionLevel: 9, palette: true, quality: 90 })
          .toBuffer()
      : await pipeline.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
  fs.writeFileSync(file, buf);
  console.log(path.basename(file), `${(before / 1024).toFixed(0)}KB → ${(buf.length / 1024).toFixed(0)}KB`);
}

function walk(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) walk(full, out);
    else if (IMAGE_EXT.test(e.name)) out.push(full);
  }
  return out;
}

const files = walk(imagesRoot).filter((f) =>
  ids.some((id) => path.basename(f).toLowerCase().startsWith(`${id}-`) || path.basename(f).toLowerCase().startsWith(`${id}.`)),
);

for (const f of files) {
  await optimize(f);
}