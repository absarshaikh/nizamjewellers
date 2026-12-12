import { Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { homeSeoDescription, homeSeoKeywords } from '../data/hero-slides';
import { absoluteUrl, SITE_CONTACT, SITE_SEO } from '../data/site-contact';

export type PageSeo = {
  title: string;
  description: string;
  keywords?: string;
  /** App path without leading slash, e.g. `products` or `product/nnb35` */
  path?: string;
  imagePath?: string;
  /** Full URL for Cloudinary / external preview images */
  imageUrl?: string;
  noIndex?: boolean;
};

const DEFAULT_SEO: PageSeo = {
  title: `Nizam Jewellers | Diamond & Gold Jewellery in ${SITE_SEO.shortLocality}`,
  description: SITE_SEO.defaultDescription,
  path: '',
};

@Injectable({ providedIn: 'root' })
export class SeoService {
  constructor(
    private title: Title,
    private meta: Meta,
  ) {}

  apply(page: Partial<PageSeo>): void {
    const merged: PageSeo = { ...DEFAULT_SEO, ...page };
    const path = (merged.path ?? '').replace(/^\//, '');
    const canonical = absoluteUrl(path);
    const image =
      merged.imageUrl?.trim() ||
      absoluteUrl(merged.imagePath ?? SITE_CONTACT.ogImagePath);

    this.title.setTitle(merged.title);

    this.meta.updateTag({ name: 'description', content: merged.description });
    if (merged.keywords?.trim()) {
      this.meta.updateTag({ name: 'keywords', content: merged.keywords.trim() });
    }
    this.meta.updateTag({
      name: 'robots',
      content: merged.noIndex ? 'noindex, nofollow' : 'index, follow',
    });

    this.meta.updateTag({ name: 'geo.region', content: 'IN-MH' });
    this.meta.updateTag({ name: 'geo.placename', content: SITE_SEO.shortLocality });
    this.meta.updateTag({
      name: 'geo.position',
      content: `${SITE_CONTACT.geo.latitude};${SITE_CONTACT.geo.longitude}`,
    });

    this.meta.updateTag({ property: 'og:title', content: merged.title });
    this.meta.updateTag({ property: 'og:description', content: merged.description });
    this.meta.updateTag({ property: 'og:url', content: canonical });
    this.meta.updateTag({ property: 'og:image', content: image });
    this.meta.updateTag({ property: 'og:locale', content: 'en_IN' });

    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: merged.title });
    this.meta.updateTag({ name: 'twitter:description', content: merged.description });
    this.meta.updateTag({ name: 'twitter:image', content: image });

    this.setCanonicalLink(canonical);
  }

  forRoute(urlAfterRedirects: string): void {
    const path = urlAfterRedirects.split('?')[0].replace(/^\//, '');
    if (path.startsWith('admin')) {
      this.apply({
        title: 'Admin | Nizam Jewellers',
        description: 'Staff sign-in for Nizam Jewellers.',
        path: 'admin',
        noIndex: true,
      });
      return;
    }
    if (path.startsWith('product/')) {
      return;
    }

    const meta = ROUTE_SEO[path];
    if (meta) {
      this.apply({ ...meta, path });
    } else if (path === '') {
      this.apply({
        ...DEFAULT_SEO,
        description: homeSeoDescription(),
        keywords: homeSeoKeywords(),
      });
    } else {
      this.apply({ ...DEFAULT_SEO, path, noIndex: true });
    }
  }

  applyProductsCategory(categoryId: string, categoryLabel: string): void {
    if (categoryId === 'all') {
      this.apply({ ...ROUTE_SEO['products'], path: 'products' });
      return;
    }
    const label = categoryLabel.toLowerCase();
    this.apply({
      title: `Diamond ${label} — 14K gold | Nizam Jewellers ${SITE_SEO.shortLocality}`,
      description: `Shop ${label} in 14K gold with GIA-certified diamonds. BIS hallmark jeweller in ${SITE_SEO.locationLabel}. Enquire on WhatsApp for pricing.`,
      path: 'products',
    });
  }

  private setCanonicalLink(href: string): void {
    if (typeof document === 'undefined') {
      return;
    }
    let link = document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = document.createElement('link');
      link.setAttribute('rel', 'canonical');
      document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }
}

const loc = SITE_SEO.locationLabel;
const area = SITE_SEO.shortLocality;

const ROUTE_SEO: Record<string, Omit<PageSeo, 'path'>> = {
  products: {
    title: `Jewellery Collection | Nizam Jewellers ${area}`,
    description: `Browse diamond rings, earrings, necklaces, pendants, bracelets and bangles in 14K gold. GIA-certified stones, hallmark gold — workshop in ${loc}. WhatsApp quotes.`,
  },
  'custom-design': {
    title: `Custom Jewellery Design | Nizam Jewellers ${area}`,
    description: `Design bespoke engagement rings, pendants and gold diamond jewellery in ${loc}. Share your idea; our in-house workshop crafts made-to-order pieces. WhatsApp consultation.`,
  },
  'try-diamond': {
    title: `Try Diamond Sizes Online | Nizam Jewellers ${area}`,
    description: `See true diamond carat sizes on your screen before you visit our ${area} showroom. Calibrate with your card, then enquire on WhatsApp for a quote.`,
  },
  faq: {
    title: `FAQ — Hallmark, Orders & Delivery | Nizam Jewellers ${area}`,
    description: `Answers about BIS hallmark gold, GIA diamonds, custom orders, delivery and WhatsApp quotes from Nizam Jewellers in ${loc}.`,
  },
  about: {
    title: `About Us — Workshop Jewellers | Nizam Jewellers ${area}`,
    description: `Over 20 years crafting gold and diamond jewellery in ${loc}. GIA-certified diamonds, BIS-registered hallmark gold, insured delivery.`,
  },
  contact: {
    title: `Contact & Visit | Nizam Jewellers ${area}`,
    description: `Visit our showroom in ${loc}. Hours, directions, phone and WhatsApp for appointments and jewellery enquiries near Mira Bhayandar.`,
  },
};