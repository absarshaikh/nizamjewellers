import { Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { absoluteUrl, SITE_CONTACT } from '../data/site-contact';

export type PageSeo = {
  title: string;
  description: string;
  /** App path without leading slash, e.g. `products` or `product/nnb35` */
  path?: string;
  imagePath?: string;
  /** Full URL for Cloudinary / external preview images */
  imageUrl?: string;
  noIndex?: boolean;
};

const DEFAULT_SEO: PageSeo = {
  title: 'Nizam Jewellers | Gold, Diamond & Silver Jewellery in Mumbai',
  description:
    'Nizam Jewellers — custom gold, diamond and silver jewellery in Mumbai. GIA-certified diamonds, in-house craftsmanship, WhatsApp quotes and secure delivery.',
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
    this.meta.updateTag({ name: 'robots', content: merged.noIndex ? 'noindex, nofollow' : 'index, follow' });

    this.meta.updateTag({ property: 'og:title', content: merged.title });
    this.meta.updateTag({ property: 'og:description', content: merged.description });
    this.meta.updateTag({ property: 'og:url', content: canonical });
    this.meta.updateTag({ property: 'og:image', content: image });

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
      this.apply(DEFAULT_SEO);
    } else {
      this.apply({ ...DEFAULT_SEO, path });
    }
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

const ROUTE_SEO: Record<string, Omit<PageSeo, 'path'>> = {
  products: {
    title: 'Jewellery Collection | Nizam Jewellers Mumbai',
    description: 'Browse rings, pendants, necklaces, bangles and custom gold and diamond designs. Enquire on WhatsApp for pricing.',
  },
  'custom-design': {
    title: 'Custom Jewellery Design | Nizam Jewellers',
    description: 'Share your design idea — metal, stone and occasion. We craft bespoke pieces in-house in Mumbai.',
  },
  'try-diamond': {
    title: 'Try Diamond Sizes Online | Nizam Jewellers',
    description: 'Visualise carat sizes before you visit. Then enquire on WhatsApp for a personalised quote.',
  },
  faq: {
    title: 'FAQ | Nizam Jewellers',
    description: 'Hallmarking, orders, delivery and WhatsApp quotes — common questions answered.',
  },
  about: {
    title: 'About Us | Nizam Jewellers Mumbai',
    description: 'Family jewellers crafting gold, diamond and silver pieces with in-house artisans and certified stones.',
  },
  contact: {
    title: 'Contact & Visit | Nizam Jewellers Mumbai',
    description: 'Showroom hours, location and WhatsApp. Reach Nizam Jewellers for appointments and enquiries.',
  },
};