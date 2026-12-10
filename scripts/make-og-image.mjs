/**
 * Social preview image 1200×630 for og:image / twitter:image.
 * Run: node scripts/make-og-image.mjs
 */
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const ring = path.join(root, 'src/assets/images/product/ring-gold.png');
const logo = path.join(root, 'src/assets/images/NJlogo.png');
const out = path.join(root, 'src/assets/images/og-image.jpg');

const W = 1200;
const H = 630;

const ringBuf = await sharp(ring)
  .resize(520, 520, { fit: 'inside', withoutEnlargement: true })
  .png()
  .toBuffer();

const logoBuf = await sharp(logo)
  .resize(220, null, { withoutEnlargement: true })
  .png()
  .toBuffer();

const ringMeta = await sharp(ringBuf).metadata();
const logoMeta = await sharp(logoBuf).metadata();

await sharp({
  create: {
    width: W,
    height: H,
    channels: 3,
    background: { r: 2, g: 12, b: 27 },
  },
})
  .composite([
  {
    input: ringBuf,
    left: Math.round((W - ringMeta.width) / 2 + 80),
    top: Math.round((H - ringMeta.height) / 2 - 20),
  },
  {
    input: logoBuf,
    left: 64,
    top: H - (logoMeta.height ?? 80) - 48,
  },
])
  .jpeg({ quality: 85, mozjpeg: true })
  .toFile(out);

console.log(`Wrote ${path.relative(root, out)}`);