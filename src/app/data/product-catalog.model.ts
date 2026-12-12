export interface ProductCategory {
  id: string;
  name: string;
  desc: string;
  image: string;
}

export type ProductMetalKey =
  | 'gold'
  | 'wtgold'
  | 'rsgold'
  | 'wygold'
  | 'wrgold'
  | 'ttgold';

export type ProductView = 'pres' | 'side' | 'top';

export interface ProductMetalImages {
  gold?: string;
  wtgold?: string;
  rsgold?: string;
  wygold?: string;
  wrgold?: string;
  ttgold?: string;
}

/** Per metal: front (pres), side, top — same shape the API can return as `views`. */
export type ProductViewsByMetal = Partial<
  Record<ProductMetalKey, Partial<Record<ProductView, string>>>
>;

/** Optional flat gallery (API-friendly); normalized to `views` in the app. */
export interface ProductGalleryItem {
  metal: ProductMetalKey;
  view: ProductView;
  url: string;
}

export interface CatalogProduct {
  id: string;
  categoryId: string;
  name: string;
  desc: string;
  /** Listing / card thumbnail */
  image: string;
  tag?: string;
  metals?: ProductMetalImages;
  views?: ProductViewsByMetal;
  gallery?: ProductGalleryItem[];
}

export interface ProductCatalogFile {
  version: number;
  generatedAt?: string;
  categories: ProductCategory[];
  products: CatalogProduct[];
}
