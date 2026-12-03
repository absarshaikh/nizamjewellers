export const DIAMOND_CUTS_CHART_SRC = 'assets/images/diamond-cuts-chart-source.webp';

export function cutImageSrc(cutId: string): string {
  return `assets/images/diamond-cuts/${cutId}.png`;
}

export const CUT_GRID_COLS = 5;
export const CUT_GRID_ROWS = 3;

export interface DiamondCut {
  id: string;
  label: string;
  col: number;
  row: number;
  /** Face-up width vs round reference diameter */
  widthFactor: number;
  /** Face-up height vs round reference diameter */
  heightFactor: number;
}

/** Positions match the 5×3 reference chart (Leon-style cut layout). */
export const DIAMOND_CUTS: DiamondCut[] = [
  { id: 'single', label: 'Single', col: 0, row: 0, widthFactor: 1, heightFactor: 1 },
  { id: 'brilliant', label: 'Brilliant', col: 1, row: 0, widthFactor: 1, heightFactor: 1 },
  { id: 'portuguese', label: 'Portuguese', col: 2, row: 0, widthFactor: 1, heightFactor: 1 },
  { id: 'trilliant', label: 'Trilliant', col: 3, row: 0, widthFactor: 1, heightFactor: 0.92 },
  { id: 'heart', label: 'Heart', col: 4, row: 0, widthFactor: 1, heightFactor: 1.05 },
  { id: 'radiant', label: 'Radiant', col: 0, row: 1, widthFactor: 0.85, heightFactor: 1.1 },
  { id: 'peruzzi', label: 'Peruzzi', col: 1, row: 1, widthFactor: 1, heightFactor: 1 },
  { id: 'princess', label: 'Princess', col: 2, row: 1, widthFactor: 1, heightFactor: 1 },
  { id: 'french', label: 'French', col: 3, row: 1, widthFactor: 1, heightFactor: 1 },
  { id: 'cushion', label: 'Cushion', col: 4, row: 1, widthFactor: 1, heightFactor: 1 },
  { id: 'lozenge', label: 'Lozenge', col: 0, row: 2, widthFactor: 0.72, heightFactor: 1.15 },
  { id: 'oval', label: 'Oval', col: 1, row: 2, widthFactor: 0.72, heightFactor: 1.28 },
  { id: 'emerald', label: 'Emerald', col: 2, row: 2, widthFactor: 0.68, heightFactor: 1.22 },
  { id: 'pear', label: 'Pear', col: 3, row: 2, widthFactor: 0.68, heightFactor: 1.32 },
  { id: 'marquise', label: 'Marquise', col: 4, row: 2, widthFactor: 0.55, heightFactor: 1.35 },
];

export function spriteBackgroundPosition(cut: DiamondCut): string {
  const x = CUT_GRID_COLS <= 1 ? 0 : (cut.col / (CUT_GRID_COLS - 1)) * 100;
  const y = CUT_GRID_ROWS <= 1 ? 0 : (cut.row / (CUT_GRID_ROWS - 1)) * 100;
  return `${x}% ${y}%`;
}