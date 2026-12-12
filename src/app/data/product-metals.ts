import { CatalogProduct, ProductMetalKey } from './product-catalog.model';

/** Display order for color chips and listing thumbnail priority. */
export const PRODUCT_METAL_ORDER: ProductMetalKey[] = [
  'gold',
  'wygold',
  'wtgold',
  'wrgold',
  'rsgold',
  'ttgold',
];

/** Matches customer site CNAME labels (+ “Gold” suffix on single tones). */
export const PRODUCT_METAL_LABELS: Record<ProductMetalKey, string> = {
  gold: 'Yellow Gold',
  wtgold: 'White Gold',
  rsgold: 'Rose Gold',
  wygold: 'White + yellow',
  wrgold: 'White + rose',
  ttgold: 'Two-tone',
};

export function metalKeysForProduct(product: CatalogProduct): ProductMetalKey[] {
  const keys = new Set<ProductMetalKey>();
  for (const k of Object.keys(product.metals ?? {})) {
    keys.add(k as ProductMetalKey);
  }
  for (const k of Object.keys(product.views ?? {})) {
    keys.add(k as ProductMetalKey);
  }
  return PRODUCT_METAL_ORDER.filter((k) => keys.has(k));
}

export function labelForMetalKey(key: ProductMetalKey): string {
  return PRODUCT_METAL_LABELS[key] ?? key;
}

export function colorLabelsForProduct(product: CatalogProduct): string[] {
  return metalKeysForProduct(product).map(labelForMetalKey);
}

/** Customer-site dot class names (`y`, `wy`, …) for listing swatches. */
export const METAL_KEY_TO_DOT: Record<ProductMetalKey, string> = {
  gold: 'y',
  wtgold: 'w',
  rsgold: 'r',
  wygold: 'wy',
  wrgold: 'wr',
  ttgold: 'tt',
};

export function dotClassForMetalKey(key: ProductMetalKey): string {
  return METAL_KEY_TO_DOT[key] ?? 'y';
}

export function colorLabelToMetalKey(label: string): ProductMetalKey | undefined {
  const needle = label.trim().toLowerCase();
  for (const [key, lbl] of Object.entries(PRODUCT_METAL_LABELS)) {
    if (lbl.toLowerCase() === needle) {
      return key as ProductMetalKey;
    }
  }
  return undefined;
}