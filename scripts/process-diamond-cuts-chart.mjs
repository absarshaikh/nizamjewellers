/**
 * Crops each cut from the chart (opaque, black studio bg).
 * On /try-diamond, blue velvet uses mix-blend-mode: screen so black disappears
 * while dark facets stay realistic — no brittle alpha keying.
 * Run: node scripts/process-diamond-cuts-chart.mjs
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import sharp from 'sharp';

const CUT_GRID_COLS = 5;
const CUT_GRID_ROWS = 3;
const DIAMOND_CUTS = [
  { id: 'single', col: 0, row: 0 },
  { id: 'brilliant', col: 1, row: 0 },
  { id: 'portuguese', col: 2, row: 0 },
  { id: 'trilliant', col: 3, row: 0 },
  { id: 'heart', col: 4, row: 0 },
  { id: 'radiant', col: 0, row: 1 },
  { id: 'peruzzi', col: 1, row: 1 },
  { id: 'princess', col: 2, row: 1 },
  { id: 'french', col: 3, row: 1 },
  { id: 'cushion', col: 4, row: 1 },
  { id: 'lozenge', col: 0, row: 2 },
  { id: 'oval', col: 1, row: 2 },
  { id: 'emerald', col: 2, row: 2 },
  { id: 'pear', col: 3, row: 2 },
  { id: 'marquise', col: 4, row: 2 },
];

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(__dirname, '..');
const input = path.join(root, 'src/assets/images/diamond-cuts-chart-source.webp');
const cutsDir = path.join(root, 'src/assets/images/diamond-cuts');

const STONE_HEIGHT_RATIO = 0.62;

const { width, height } = await sharp(input).metadata();
const cellW = Math.floor(width / CUT_GRID_COLS);
const cellH = Math.floor(height / CUT_GRID_ROWS);

fs.mkdirSync(cutsDir, { recursive: true });

for (const cut of DIAMOND_CUTS) {
  const left = cut.col * cellW;
  const top = cut.row * cellH;
  const inset = 10;
  const logoSkip = cut.row === 0 ? 40 : 12;
  const stoneH = Math.max(1, Math.floor(cellH * STONE_HEIGHT_RATIO));
  const extractTop = top + inset + logoSkip;
  const extractH = Math.max(1, Math.min(stoneH - inset, height - extractTop));
  const extractLeft = left + inset;
  const extractW = Math.max(1, Math.min(cellW - inset * 2, width - extractLeft));

  if (extractLeft + extractW > width || extractTop + extractH > height) {
    throw new Error(
      `${cut.id}: extract overflow ${extractLeft}+${extractW}>${width} or ${extractTop}+${extractH}>${height}`,
    );
  }

  await sharp(input)
    .extract({
      left: extractLeft,
      top: extractTop,
      width: extractW,
      height: extractH,
    })
    .png()
    .toFile(path.join(cutsDir, `${cut.id}.png`));
}

console.log('Wrote', DIAMOND_CUTS.length, 'cuts to', cutsDir);