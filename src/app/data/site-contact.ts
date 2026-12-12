/**
 * Single source for phone, address, and public site URL (SEO, footer, WhatsApp).
 * Update streetAddress and maps URLs when you pin the exact shop on Google Maps.
 */
export const SITE_CONTACT = {
  brandName: 'Nizam Jewellers',
  /** Locality for SEO and schema (Google Business should match). */
  city: 'Mira Road',
  district: 'Thane',
  region: 'Maharashtra',
  country: 'IN',

  /** Human-readable location for footer and contact (keep NAP consistent everywhere). */
  localityDisplay: 'Mira Road, Thane, Maharashtra',

  /** Add shop / building line when ready — shown in schema streetAddress. */
  streetAddress: 'Mira Road',

  /** Display format */
  phoneDisplay: '+91 86554 31567',
  email: 'nizamshaikh@nizamjewellers.in',
  emailDisplay: 'nizamshaikh@nizamjewellers.in',
  mailtoHref: 'mailto:nizamshaikh@nizamjewellers.in',
  /** E.164 without + for wa.me */
  whatsappNumber: '918655431567',
  telHref: 'tel:+918655431567',

  /** Legal name on BIS Certificate of Registration (if different from brand). */
  bisRegisteredName: 'Nizam Jewellers & Co',

  /** Certificate No. from BIS “Certificate of Registration for Selling Articles with Hallmark”. */
  bisHallmarkLicense: 'HM/C-7791636411',

  /**
   * Exact wording with the BIS logo (HM/Jeweller/Guidelines §3.1).
   * Do not paraphrase or alter the mark colours/proportions.
   */
  bisDisplayTagline: 'Hallmarked Jewellery available for sale',

  /** Scanned Certificate of Registration (display §3.2 — show in-store; PDF on site). */
  bisCertificatePdf: 'assets/images/bis.pdf',

  bisGuidelinesUrl:
    'https://www.bis.gov.in/wp-content/uploads/2024/01/Revised-Guidelines-for-JEWELLERS-Jan-24.pdf',

  /** @deprecated Use streetAddress + localityDisplay in templates */
  addressLine1: 'Mira Road',
  addressLine2: 'Thane, Maharashtra, India',
  postalCode: '401107',

  geo: {
    latitude: 19.2814,
    longitude: 72.8692,
  },

  /** Replace with Google Maps Share link for your exact showroom when available. */
  mapsEmbedUrl:
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d30132.5!2d72.8692!3d19.2814!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3be7b3f3b3b3b3b3%3A0x0!2sMira%20Road%2C%20Thane%2C%20Maharashtra!5e0!3m2!1sen!2sin!4v1700000000000!5m2!1sen!2sin',

  mapsDirectionsUrl:
    'https://www.google.com/maps/search/?api=1&query=Mira+Road%2C+Thane%2C+Maharashtra%2C+India',

  hours: [
    { days: 'Mon – Sat', time: '10:00 AM – 8:00 PM' },
    { days: 'Sunday', time: 'Closed' },
  ],

  /** Canonical production URL (sitemap, OG). Change when you use a custom domain. */
  siteUrl: 'https://nizamjewellers.vercel.app',

  /** Social / link preview image (absolute URL built at runtime) */
  ogImagePath: 'assets/images/product/ring.jpg',

  defaultWhatsAppMessage:
    'Hello Nizam Jewellers, I would like to enquire about your jewellery collection.',

  /** Full profile URLs — replace `#` with your Instagram / Facebook page links */
  social: {
    instagram: 'https://www.instagram.com/nizam.jewellers/',
    facebook: 'https://www.facebook.com/people/Nizam-Jewellers/61597364586238/',
  },
} as const;

/** For meta titles and descriptions */
export const SITE_SEO = {
  shortLocality: 'Mira Road',
  locationLabel: 'Mira Road, Thane, Maharashtra',
  metroLabel: 'Mumbai Metropolitan Region',
  defaultDescription:
    'BIS-registered jeweller in Mira Road, Thane — custom 14K gold and GIA-certified diamond jewellery. In-house workshop, WhatsApp quotes and secure delivery.',
} as const;

export function whatsAppUrl(text?: string): string {
  const msg = text ?? SITE_CONTACT.defaultWhatsAppMessage;
  return `https://wa.me/${SITE_CONTACT.whatsappNumber}?text=${encodeURIComponent(msg)}`;
}

export function absoluteUrl(path: string): string {
  const base = SITE_CONTACT.siteUrl.replace(/\/$/, '');
  const p = path.startsWith('/') ? path : `/${path}`;
  return p === '/' ? base : `${base}${p}`;
}