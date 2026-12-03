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
  staticCatalog: 'assets/catalog/products.json',

  /** Try API first, then static JSON, then in-app static seed data. */
  preferApi: true,
} as const;