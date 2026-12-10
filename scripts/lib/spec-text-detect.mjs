import sharp from 'sharp';

const SAMPLE = 600;

/**
 * Workshop spec text (e.g. "14K / STY:NAP78 / G=2.830 GMS") is printed as small grey/black
 * glyphs on the empty white field beside the piece. Jewellery and its reflections are
 * coloured or blurred, so we look for many tiny near-neutral dark specks in the outer
 * lower bands with mostly white around them.
 */
export async function specTextScore(imagePath) {
  const { data, info } = await sharp(imagePath, { limitInputPixels: false })
    .flatten({ background: '#ffffff' })
    .resize(SAMPLE, SAMPLE, { fit: 'fill' })
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const w = info.width;
  const h = info.height;
  const ch = info.channels;

  function bandScore(x0, x1, y0, y1) {
    let ink = 0;
    let bright = 0;
    let total = 0;
    let rowsWithInk = 0;
    for (let y = Math.floor(y0 * h); y < Math.floor(y1 * h); y++) {
      let rowInk = 0;
      for (let x = Math.floor(x0 * w); x < Math.floor(x1 * w); x++) {
        const i = (y * w + x) * ch;
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        const max = Math.max(r, g, b);
        const min = Math.min(r, g, b);
        total++;
        if (max > 235) bright++;
        if (max < 90 && max - min < 22) {
          ink++;
          rowInk++;
        }
      }
      if (rowInk > 0) rowsWithInk++;
    }
    return { ink: ink / total, bright: bright / total, rows: rowsWithInk };
  }

  const right = bandScore(0.62, 0.98, 0.45, 0.97);
  const left = bandScore(0.02, 0.38, 0.45, 0.97);
  return { right, left };
}

export async function hasSpecText(imagePath) {
  const { right, left } = await specTextScore(imagePath);
  // Text sits on one side only; earring pairs / symmetric pieces score on both sides.
  const side = (s, other) =>
    s.bright >= 0.7 && s.ink >= 0.01 && s.ink < 0.1 && s.ink - other.ink >= 0.008;
  return side(right, left) || side(left, right);
}
