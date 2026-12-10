/**
 * Build favicon + touch icon from navbar logo (NJlogo.png).
 * Run: node scripts/make-favicon.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import toIco from 'to-ico';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const logo = path.join(root, 'src/assets/images/NJlogo.png');
const imagesDir = path.join(root, 'src/assets/images');
const faviconIco = path.join(root, 'src/favicon.ico');

const sizes = [
  { name: 'favicon-16x16.png', size: 16 },
  { name: 'favicon-32x32.png', size: 32 },
  { name: 'apple-touch-icon.png', size: 180 },
];

for (const { name, size } of sizes) {
  const out = path.join(imagesDir, name);
  await sharp(logo)
    .resize(size, size, {
      fit: 'contain',
      background: { r: 0, g: 0, b: 0, alpha: 0 },
    })
    .png()
    .toFile(out);
  console.log('wrote', path.relative(root, out));
}

const p16 = path.join(imagesDir, 'favicon-16x16.png');
const p32 = path.join(imagesDir, 'favicon-32x32.png');
const ico = await toIco([fs.readFileSync(p16), fs.readFileSync(p32)]);
fs.writeFileSync(faviconIco, ico);
console.log('wrote', path.relative(root, faviconIco));