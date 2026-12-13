/** Catalogue gold weights are 14K casting weights (same as nizamjewellers.in). */
export type ProductPurity = '9K' | '14K' | '18K';

export const PURITY_GOLD_FACTOR: Record<ProductPurity, number> = {
  '18K': 1.17,
  '14K': 1,
  '9K': 0.87,
};

export type ProductSpecRow = { label: string; value: string };

export function parseProductDesc(desc: string): {
  specs: ProductSpecRow[];
  narrative: string;
} {
  const trimmed = desc.trim();
  if (!trimmed) {
    return { specs: [], narrative: '' };
  }
  const parts = trimmed.split(/\n\n+/);
  const specBlock = parts[0] ?? '';
  const narrative = parts.slice(1).join('\n\n').trim();
  const specs: ProductSpecRow[] = [];
  for (const line of specBlock.split('\n')) {
    const m = line.match(/^([^:]+):\s*(.+)$/);
    if (m) {
      specs.push({ label: m[1].trim(), value: m[2].trim() });
    }
  }
  return { specs, narrative };
}

function parseGrams(value: string): number {
  return parseFloat(value.replace(/[^\d.]/g, ''));
}

export function metalLabelForSelection(
  purity: ProductPurity,
  colorLabel: string,
): string {
  const tone = colorLabel.replace(/\s+Gold$/i, '').trim().toLowerCase();
  if (!tone) {
    return `${purity} gold`;
  }
  return `${purity} ${tone} gold`;
}

/** Gold weight at purity; gross = converted gold + same stone weight (1 ct ≈ 0.2 g in gross). */
export function displaySpecRows(
  specs: ProductSpecRow[],
  purity: ProductPurity,
  colorLabel: string,
): ProductSpecRow[] {
  const gold14k = parseGrams(
    specs.find((s) => s.label === 'Gold weight')?.value ?? '',
  );
  const gross14k = parseGrams(
    specs.find((s) => s.label === 'Gross weight')?.value ?? '',
  );

  return specs.map((row) => {
    const { label, value } = row;

    if (label === 'Metal') {
      return { label, value: metalLabelForSelection(purity, colorLabel) };
    }

    if (label === 'Gold weight' && Number.isFinite(gold14k)) {
      const scaled = gold14k * (PURITY_GOLD_FACTOR[purity] ?? 1);
      return { label, value: `approx. ${scaled.toFixed(2)} g` };
    }

    if (label === 'Gross weight') {
      if (Number.isFinite(gold14k) && Number.isFinite(gross14k)) {
        const scaled =
          gold14k * (PURITY_GOLD_FACTOR[purity] ?? 1) + (gross14k - gold14k);
        return { label, value: `approx. ${scaled.toFixed(2)} g` };
      }
      if (Number.isFinite(gross14k)) {
        return { label, value: `approx. ${gross14k.toFixed(2)} g in 14K` };
      }
    }

    if (label === 'Total diamond weight' && /^\d/.test(value)) {
      return { label, value: `approx. ${value}` };
    }

    return { label, value };
  });
}