import { RING_SIZE_CHART } from './ring-size.data';

export type ProductSizeKind = 'ring' | 'bangle' | 'bracelet' | 'necklace';

export interface SizeOption {
  value: string;
  label: string;
}

export const SIZE_NOT_SURE_VALUE = '';

export const RING_SIZE_OPTIONS: SizeOption[] = [
  { value: SIZE_NOT_SURE_VALUE, label: 'Not sure, please help me' },
  ...RING_SIZE_CHART.map((row) => ({
    value: String(row.indianSize),
    label: String(row.indianSize),
  })),
];

export const BANGLE_SIZE_OPTIONS: SizeOption[] = [
  { value: SIZE_NOT_SURE_VALUE, label: 'Not sure, please help me' },
  { value: '52 × 42 mm', label: 'Smaller — 52 × 42 mm (2.05 × 1.65 in)' },
  { value: '55 × 45 mm', label: 'Standard — 55 × 45 mm (2.17 × 1.77 in)' },
  { value: '58 × 48 mm', label: 'Larger — 58 × 48 mm (2.28 × 1.89 in)' },
  { value: '61 × 51 mm', label: 'Largest — 61 × 51 mm (2.40 × 2.01 in)' },
];

export const BRACELET_SIZE_OPTIONS: SizeOption[] = [
  { value: SIZE_NOT_SURE_VALUE, label: 'Not sure, please help me' },
  { value: '6', label: '6 in (15.2 cm)' },
  { value: '6.5', label: '6.5 in (16.5 cm)' },
  { value: '7', label: '7 in (17.8 cm) — standard' },
  { value: '7.5', label: '7.5 in (19.1 cm)' },
  { value: '8', label: '8 in (20.3 cm)' },
];

export const BANGLE_WEIGHT_NOTE =
  'The weights shown are for the standard 55 × 45 mm oval. Another size changes the gold weight and price slightly.';

export const BANGLE_SIZE_GUIDE_MEDIA = {
  poster: 'assets/images/guide/bangle-size-guide.gif',
} as const;

export const BRACELET_SIZE_GUIDE_MEDIA = {
  image: 'assets/images/guide/bracelet-size-guide.gif',
} as const;

export const BANGLE_SIZE_GUIDE_INTRO =
  'Our bangles are oval and open on a hinge, so they go around the wrist, not over the hand.';

export const BANGLE_SIZE_GUIDE_STEPS = [
  'No bangle at hand? Wrap a string or a strip of paper snugly around your wrist bone, mark where it meets, and measure that length on a ruler or tape.',
  'Have a bangle that fits? Measure its inside across the widest and narrowest part in mm or inches.',
  'Between two sizes, or a bigger wrist? WhatsApp us the numbers and we will make it to fit.',
];

export const BRACELET_SIZE_HINT =
  'Wrap a soft tape or a strip of paper around your wrist, measure it, and add about half an inch for a comfortable fit.';

export const NECKLACE_SIZE_NOTE =
  'Length: 16 inches, adjustable up to 18 inches. Need it longer? Mention it in your WhatsApp message.';

export function sizeKindForCategory(categoryId: string): ProductSizeKind | null {
  switch (categoryId) {
    case 'ring':
    case 'bangle':
    case 'bracelet':
    case 'necklace':
      return categoryId;
    default:
      return null;
  }
}

export function sizeOptionsForKind(kind: ProductSizeKind): SizeOption[] {
  switch (kind) {
    case 'ring':
      return RING_SIZE_OPTIONS;
    case 'bangle':
      return BANGLE_SIZE_OPTIONS;
    case 'bracelet':
      return BRACELET_SIZE_OPTIONS;
    default:
      return [];
  }
}

export function sizeFieldLabel(kind: ProductSizeKind): string {
  switch (kind) {
    case 'ring':
      return 'Ring size (Indian)';
    case 'bangle':
      return 'Bangle size';
    case 'bracelet':
      return 'Bracelet length';
    case 'necklace':
      return 'Length';
  }
}

export function ringWeightNote(productDesc: string): string {
  const mens = /men's band/i.test(productDesc);
  return mens
    ? 'The weights shown are for US 10.5 (Indian 23). Another size changes the gold weight and price slightly.'
    : 'The weights shown are for US 7 (Indian 14). Another size changes the gold weight and price slightly.';
}

export function weightNoteForKind(
  kind: ProductSizeKind | null,
  productDesc: string,
): string | null {
  switch (kind) {
    case 'ring':
      return ringWeightNote(productDesc);
    case 'bangle':
      return BANGLE_WEIGHT_NOTE;
    case 'bracelet':
      return BRACELET_SIZE_HINT;
    case 'necklace':
      return NECKLACE_SIZE_NOTE;
    default:
      return null;
  }
}

function ringWhatsAppFragment(indianSize: string): string {
  const row = RING_SIZE_CHART.find((r) => String(r.indianSize) === indianSize);
  if (!row) {
    return `ring size Indian ${indianSize}`;
  }
  return `ring size US ${row.usSize} (Indian ${row.indianSize})`;
}

/** Line for WhatsApp / form when customer picks a size. */
export function sizeTextForOrder(
  kind: ProductSizeKind | null,
  value: string,
): string | null {
  if (!kind || kind === 'necklace') {
    return null;
  }
  if (!value) {
    return 'Please help me choose the size.';
  }
  switch (kind) {
    case 'ring':
      return `In ${ringWhatsAppFragment(value)}.`;
    case 'bangle':
      return `Bangle size: ${value}.`;
    case 'bracelet':
      return `Bracelet length: ${value} in.`;
    default:
      return null;
  }
}