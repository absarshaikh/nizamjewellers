import { Injectable } from '@angular/core';
import {
  absoluteUrl,
  SITE_CONTACT,
  SITE_SEO,
  whatsAppUrl,
} from '../data/site-contact';
import { PRODUCT_CATALOG } from '../data/products.data';

const STORE_ID = `${SITE_CONTACT.siteUrl.replace(/\/$/, '')}/#jewelrystore`;
const WEBSITE_ID = `${SITE_CONTACT.siteUrl.replace(/\/$/, '')}/#website`;

@Injectable({ providedIn: 'root' })
export class SiteSchemaService {
  private injected = false;

  injectLocalBusinessSchema(): void {
    if (this.injected || typeof document === 'undefined') {
      return;
    }
    this.injected = true;

    const schema = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'WebSite',
          '@id': WEBSITE_ID,
          url: SITE_CONTACT.siteUrl,
          name: SITE_CONTACT.brandName,
          description: SITE_SEO.defaultDescription,
          inLanguage: 'en-IN',
          publisher: { '@id': STORE_ID },
        },
        {
          '@type': 'JewelryStore',
          '@id': STORE_ID,
          name: SITE_CONTACT.brandName,
          url: SITE_CONTACT.siteUrl,
          telephone: SITE_CONTACT.phoneDisplay.replace(/\s/g, ''),
          email: SITE_CONTACT.email,
          image: absoluteUrl(SITE_CONTACT.ogImagePath),
          description: SITE_SEO.defaultDescription,
          priceRange: '₹₹₹',
          hasMap: SITE_CONTACT.mapsDirectionsUrl,
          geo: {
            '@type': 'GeoCoordinates',
            latitude: SITE_CONTACT.geo.latitude,
            longitude: SITE_CONTACT.geo.longitude,
          },
          address: {
            '@type': 'PostalAddress',
            streetAddress: SITE_CONTACT.streetAddress,
            addressLocality: SITE_CONTACT.city,
            addressRegion: SITE_CONTACT.region,
            postalCode: SITE_CONTACT.postalCode || undefined,
            addressCountry: SITE_CONTACT.country,
          },
          areaServed: [
            { '@type': 'City', name: 'Mira Road' },
            { '@type': 'City', name: 'Bhayandar' },
            { '@type': 'City', name: 'Thane' },
            { '@type': 'AdministrativeArea', name: SITE_SEO.metroLabel },
          ],
          openingHoursSpecification: [
            {
              '@type': 'OpeningHoursSpecification',
              dayOfWeek: [
                'Monday',
                'Tuesday',
                'Wednesday',
                'Thursday',
                'Friday',
                'Saturday',
              ],
              opens: '10:00',
              closes: '20:00',
            },
          ],
          sameAs: [
            whatsAppUrl(),
            SITE_CONTACT.social.instagram,
            SITE_CONTACT.social.facebook,
          ].filter((url) => url && url !== '#'),
        },
      ],
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'nizam-site-schema';
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  setProductSchema(input: {
    id: string;
    name: string;
    description: string;
    imagePath: string;
    category?: string;
  }): void {
    if (typeof document === 'undefined') {
      return;
    }
    document.getElementById('nizam-product-schema')?.remove();

    const image = input.imagePath.startsWith('http')
      ? input.imagePath
      : absoluteUrl(input.imagePath);

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: input.name,
      description: input.description.slice(0, 500),
      image,
      sku: input.id,
      brand: {
        '@type': 'Brand',
        name: SITE_CONTACT.brandName,
      },
      category: input.category,
      offers: {
        '@type': 'Offer',
        url: absoluteUrl(`product/${input.id}`),
        priceCurrency: 'INR',
        availability: 'https://schema.org/InStock',
        seller: { '@id': STORE_ID },
        priceSpecification: {
          '@type': 'PriceSpecification',
          priceCurrency: 'INR',
          description: 'Price on enquiry via WhatsApp',
        },
      },
    };

    const script = document.createElement('script');
    script.type = 'application/ld+json';
    script.id = 'nizam-product-schema';
    script.text = JSON.stringify(schema);
    document.head.appendChild(script);
  }

  clearProductSchema(): void {
    document.getElementById('nizam-product-schema')?.remove();
  }

  /** Static paths for sitemap maintenance (optional tooling). */
  static sitemapPaths(): string[] {
    const staticPaths = [
      '',
      'products',
      'custom-design',
      'try-diamond',
      'faq',
      'about',
      'contact',
    ];
    const productPaths = PRODUCT_CATALOG.map((p) => `product/${p.id}`);
    return [...staticPaths, ...productPaths];
  }
}