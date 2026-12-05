/** Categories whose rows are authored in products.json (Downloads import). */
export const CATALOG_ASSET_CATEGORY_IDS = [
  'bracelet',
  'bangle',
  'earring',
  'pendent',
];

export function isCatalogAssetCategory(categoryId) {
  return CATALOG_ASSET_CATEGORY_IDS.includes(categoryId);
}