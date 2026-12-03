export interface ProductCategory {
  id: string;
  name: string;
  desc: string;
  image: string;
}

export interface CatalogProduct {
  id: string;
  categoryId: string;
  name: string;
  desc: string;
  image: string;
  tag?: string;
}

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  {
    id: 'ring',
    name: 'Ring',
    desc: '',
    image: 'assets/images/product/ring.jpg',
  },
  {
    id: 'bracelet',
    name: 'Bracelet',
    desc: 'Diamond bracelets in 14K gold — articulated brilliance from the Nizam workshop collection.',
    image: 'assets/catalog/images/bracelets/nnb35.jpg',
  },
  {
    id: 'pendent',
    name: 'Pendants',
    desc: '',
    image: 'assets/images/product/locket.jpg',
  },
  {
    id: 'bangle',
    name: 'Bangle',
    desc: 'Hinged kadas and bangles — channel-set stones, jaali galleries, and royal silhouettes.',
    image: 'assets/catalog/images/bangles/nnbk31.jpg',
  },
  {
    id: 'necklace',
    name: 'Necklace',
    desc: '',
    image: 'assets/images/product/chain.jpg',
  },
  {
    id: 'earring',
    name: 'Earring',
    desc: '',
    image: 'assets/images/product/earring.jpg',
  },
];

export const PRODUCT_CATALOG: CatalogProduct[] = [
  {
    id: 'ring-classic',
    categoryId: 'ring',
    name: 'Classic Solitaire Ring',
    desc: 'Timeless solitaire with brilliant centre stone.',
    image: 'assets/images/product/ring.jpg',
    tag: 'Bestseller',
  },
  {
    id: 'ring-halo',
    categoryId: 'ring',
    name: 'Halo Diamond Ring',
    desc: 'Micro-set halo for extra sparkle and presence.',
    image: 'assets/images/product/ring.jpg',
  },
  {
    id: 'pendent-heart',
    categoryId: 'pendent',
    name: 'Heart Pendant',
    desc: 'Personalised keepsake with a polished frame.',
    image: 'assets/images/product/locket.jpg',
  },
  {
    id: 'pendent-oval',
    categoryId: 'pendent',
    name: 'Oval Heritage Pendant',
    desc: 'Vintage-inspired silhouette with secure clasp.',
    image: 'assets/images/product/locket.jpg',
  },
  {
    id: 'necklace-minimal',
    categoryId: 'necklace',
    name: 'Minimal Link Necklace',
    desc: 'Lightweight necklace for daily wear or layering.',
    image: 'assets/images/product/chain.jpg',
  },
  {
    id: 'necklace-statement',
    categoryId: 'necklace',
    name: 'Statement Gold Necklace',
    desc: 'Heavier links with a confident, premium look.',
    image: 'assets/images/product/chain.jpg',
  },
  {
    id: 'earring-stud',
    categoryId: 'earring',
    name: 'Classic Diamond Studs',
    desc: 'Secure posts with brilliant-centre stones for everyday elegance.',
    image: 'assets/images/product/earring.jpg',
    tag: 'New',
  },
  {
    id: 'earring-drop',
    categoryId: 'earring',
    name: 'Gold Drop Earrings',
    desc: 'Graceful drop design with a polished, lightweight finish.',
    image: 'assets/images/product/earring.jpg',
  },
];

export const CATEGORY_FILTERS: { id: string; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'ring', label: 'Ring' },
  { id: 'bracelet', label: 'Bracelet' },
  { id: 'pendent', label: 'Pendants' },
  { id: 'bangle', label: 'Bangle' },
  { id: 'necklace', label: 'Necklace' },
  { id: 'earring', label: 'Earring' },
];

export function getBaseProductId(catalogId: string): string {
  const item = PRODUCT_CATALOG.find((p) => p.id === catalogId);
  return item?.id ?? catalogId;
}

export function getCatalogProduct(id: string): CatalogProduct | undefined {
  return PRODUCT_CATALOG.find((p) => p.id === id);
}

export function getCategoryLabel(categoryId: string): string {
  return CATEGORY_FILTERS.find((c) => c.id === categoryId)?.label ?? 'Products';
}
