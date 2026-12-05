/**
 * Catalog data source — point `catalog` at your API when the backend is live.
 *
 * Local dev (with `ng serve` + proxy): keep `/api/catalog`
 * Production API: e.g. `https://api.nizamjewellers.com/api/catalog`
 */
export const CATALOG_API_CONFIG = {
  /** Full catalog payload (categories + products with metals/views). */
  catalog: '/api/catalog',

  /** Bundled fallback when the API is down or unset. */
  staticCatalog: 'assets/catalog/products.json?v=20251206',

  /**
   * Frozen static site: catalogue ships from bundled `products.json`.
   * Set `true` only when the API is actively maintained and must override rings/necklaces from DB.
   */
  preferApi: false,
} as const;