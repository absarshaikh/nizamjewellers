/**
 * Crops / normalises footer trust logos for readable display.
 * Run: node scripts/prepare-trust-logos.mjs
 */
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const imgDir = path.join(__dirname, '../src/assets/images');

const giaIn = path.join(imgDir, 'gia.png');
/** Official BIS mark — edit src/assets/images/bis-trust.png directly (not regenerated here). */

/** Full GIA lockup from master (no side crop) */
await sharp(giaIn)
  .resize({ height: 184, kernel: sharp.kernel.lanczos3, withoutEnlargement: false })
  .png()
  .toFile(path.join(imgDir, 'gia-trust.png'));

/** Sequel — use src/assets/images/sequel-trust.png (not regenerated here). */

console.log('Wrote gia-trust.png (bis-trust.png, sequel-trust.png unchanged)');