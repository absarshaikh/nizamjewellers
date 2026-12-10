/**
 * Catalog image folders under src/assets/catalog/images/
 * Used by optimize-catalog-images.mjs (--only) and documented in npm scripts.
 */
export const CATALOG_IMAGE_FOLDERS = [
  'rings',
  'earrings',
  'pendants',
  'bracelets',
  'bangles',
  'necklaces',
];

/** Category id (products.json) → image folder name */
export const CATEGORY_TO_FOLDER = {
  ring: 'rings',
  earring: 'earrings',
  pendent: 'pendants',
  bracelet: 'bracelets',
  bangle: 'bangles',
  necklace: 'necklaces',
};