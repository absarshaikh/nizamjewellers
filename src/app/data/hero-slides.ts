import { SITE_SEO, whatsAppUrl } from './site-contact';

export type HeroSlideTone = 'ivory' | 'warm' | 'navy';
export type HeroSlideKind = 'intro' | 'product' | 'workshop' | 'promo';

export interface HeroSlideAction {
  label: string;
  primary?: boolean;
  routerLink?: string;
  fragment?: string;
  href?: string;
  external?: boolean;
}

export interface HeroSlideDefinition {
  id: string;
  kind: HeroSlideKind;
  tone: HeroSlideTone;
  /** Product catalogue id when kind is intro or product */
  productId?: string;
  /** Workshop still under assets/images/hero/workshop/ */
  workshopKey?: 'design' | 'filing' | 'polish' | 'inspect';
  workshopCaption?: string;
  /** Workshop still path override (defaults to assets/images/hero/workshop/{workshopKey}.jpg). */
  workshopImage?: string;
  /** Full poster image when kind is promo (shown uncropped). */
  promoImage?: string;
  promoAlt?: string;
  /** Inclusive ISO dates; slide is hidden outside this window. */
  showFrom?: string;
  showUntil?: string;
  flipMedia?: boolean;
  eyebrow?: string;
  headline: string;
  headlineAccent: string;
  lead: string;
  actions: HeroSlideAction[];
  /** Extra homepage meta keywords when this promo slide is active. */
  seoKeywords?: readonly string[];
}

const waRingQuote = whatsAppUrl(
  'Hello Nizam Jewellers, I would like a quote for a ring.',
);
const waGeneral = whatsAppUrl(
  'Hello Nizam Jewellers, I would like to know more about your jewellery.',
);
const waChristmasOffer = whatsAppUrl(
  'Hello Nizam Jewellers, I would like to know more about the Christmas 20% off offer.',
);

/** Banner carousel copy aligned with nizamjewellers.in (image-only; no video). */
export const HERO_SLIDE_DEFINITIONS: HeroSlideDefinition[] = [
  {
    id: 'christmas-2026',
    kind: 'promo',
    tone: 'navy',
    promoImage: 'assets/images/hero/promo/christmas-2026.webp',
    promoAlt:
      'Merry Christmas from Nizam Jewellers — 20% off on all products',
    showUntil: '2026-12-31',
    eyebrow: 'Christmas offer',
    headline: 'Merry Christmas.',
    headlineAccent: '20% off on all products.',
    lead:
      'Celebrate the season with fine diamond jewellery from our Mira Road workshop. Pick a design, choose your gold and diamonds, and ask for your festive price on WhatsApp.',
    actions: [
      { label: 'Shop the offer', routerLink: '/products', primary: true },
      { label: 'Ask on WhatsApp', href: waChristmasOffer, external: true },
    ],
    seoKeywords: [
      'Christmas jewellery offer',
      'Merry Christmas jewellery',
      '20% off diamond jewellery',
      'festive jewellery Mira Road',
      'Christmas gold jewellery Thane',
    ],
  },
  {
    id: 'welcome',
    kind: 'promo',
    tone: 'ivory',
    promoImage: 'assets/images/hero/promo/welcome.webp',
    promoAlt:
      'Welcome to Nizam Jewellers — diamond necklace, rings, earrings and bracelets',
    eyebrow: 'Welcome to Nizam Jewellers',
    headline: 'Fine diamond jewellery,',
    headlineAccent: 'made in our own workshop.',
    lead:
      'Necklaces, rings, earrings, pendants and bracelets in yellow, white and rose gold, set with natural or laboratory-grown diamonds by our artisans in Mira Road.',
    actions: [
      { label: 'Explore the collection', routerLink: '/products', primary: true },
      { label: 'Design your own', routerLink: '/custom-design' },
    ],
    seoKeywords: [
      'Welcome to Nizam Jewellers',
      'fine diamond jewellery',
      'diamond necklace',
      'diamond rings',
      'diamond earrings',
      'diamond pendants',
      'diamond bracelets',
      'yellow white rose gold jewellery',
      'laboratory-grown diamonds',
      'in-house jewellery workshop',
    ],
  },
  {
    id: 'intro',
    kind: 'intro',
    tone: 'ivory',
    productId: 'nar369',
    eyebrow: 'Nizam Jewellers · Mira Road',
    headline: 'Crafted in our workshop.',
    headlineAccent: 'No showroom markup.',
    lead:
      'Diamond rings, pendants, earrings, necklaces, bangles and bracelets in 18K, 14K and 9K gold, made by our own artisans in Mumbai for over 20 years. Pick a design, choose your gold and diamonds, and order on WhatsApp.',
    actions: [
      { label: 'Browse designs', routerLink: '/products', primary: true },
      { label: 'Design your own', routerLink: '/custom-design' },
    ],
  },
  {
    id: 'rings',
    kind: 'product',
    tone: 'navy',
    productId: 'nar93',
    flipMedia: true,
    headline: 'Rings,',
    headlineAccent: 'made for you.',
    lead:
      'Ring designs spanning halos, bands and gemstone styles in yellow, white or rose gold. Choose your gold and diamonds, and our artisans make it in our workshop.',
    actions: [
      { label: 'See all rings', routerLink: '/products', primary: true },
      {
        label: 'Get a quote on WhatsApp',
        href: waRingQuote,
        external: true,
      },
    ],
  },
  {
    id: 'custom',
    kind: 'product',
    tone: 'warm',
    productId: 'nnp135',
    headline: 'Have a design in mind?',
    headlineAccent: 'We will make it.',
    lead:
      'Send us a sketch, a photo or just an idea on WhatsApp. We suggest the gold and diamonds, share a quote before you order, and make it by hand.',
    actions: [
      { label: 'Design your own', routerLink: '/custom-design', primary: true },
      { label: 'See how a ring is made', routerLink: '/', fragment: 'ring-assembly' },
    ],
  },
  {
    id: 'workshop-cad',
    kind: 'workshop',
    tone: 'ivory',
    workshopKey: 'design',
    workshopCaption: 'Designed on CAD',
    flipMedia: true,
    headline: 'Designed on CAD,',
    headlineAccent: 'made to your size.',
    lead:
      'Every piece starts as a precise 3D model in our own workshop, drawn to your size and your choice of gold and diamonds.',
    actions: [
      { label: 'Design your own', routerLink: '/custom-design', primary: true },
      { label: 'Browse designs', routerLink: '/products' },
    ],
  },
  {
    id: 'workshop-filing',
    kind: 'workshop',
    tone: 'navy',
    workshopKey: 'filing',
    workshopCaption: 'Sawing and filing',
    headline: 'Shaped by hand,',
    headlineAccent: 'the patient way.',
    lead:
      'No factory line. Our artisans saw, file and refine every piece by hand — hours of patient work go into each design.',
    actions: [
      { label: 'Browse designs', routerLink: '/products', primary: true },
      { label: 'Design your own', routerLink: '/custom-design' },
    ],
  },
  {
    id: 'workshop-polish',
    kind: 'workshop',
    tone: 'warm',
    workshopKey: 'polish',
    workshopCaption: 'Setting and polishing',
    flipMedia: true,
    headline: 'Set and polished,',
    headlineAccent: 'to a mirror shine.',
    lead:
      'Every stone is secured and every surface polished by hand, at our own bench.',
    actions: [
      { label: 'Design your own', routerLink: '/custom-design', primary: true },
      { label: 'Browse designs', routerLink: '/products' },
    ],
  },
  {
    id: 'workshop-inspect',
    kind: 'workshop',
    tone: 'navy',
    workshopKey: 'inspect',
    workshopImage: 'assets/images/hero/workshop/inspect-ring.jpg',
    workshopCaption: 'Final inspection',
    headline: 'Checked stone by stone,',
    headlineAccent: 'before it reaches you.',
    lead:
      'Every diamond is checked before it leaves our hands, and every gold piece of 2 g and above carries its BIS hallmark with HUID.',
    actions: [
      { label: 'Browse designs', routerLink: '/products', primary: true },
      {
        label: 'Ask on WhatsApp',
        href: waGeneral,
        external: true,
      },
    ],
  },
];

const HOME_SEO_KEYWORDS_BASE = [
  'Nizam Jewellers',
  'jewellery Mira Road',
  'diamond jewellery Thane',
  'BIS hallmark gold',
  'GIA certified diamonds',
  'custom diamond jewellery',
  '14K gold jewellery',
] as const;

function localIsoDate(d = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function slideVisibleOn(slide: HeroSlideDefinition, isoDate: string): boolean {
  if (slide.showFrom && isoDate < slide.showFrom) {
    return false;
  }
  if (slide.showUntil && isoDate > slide.showUntil) {
    return false;
  }
  return true;
}

/** Homepage meta keywords (base terms + active promo banners). */
export function homeSeoKeywords(isoDate = localIsoDate()): string {
  const promoKeys = HERO_SLIDE_DEFINITIONS.filter(
    (s) => s.kind === 'promo' && s.seoKeywords?.length && slideVisibleOn(s, isoDate),
  ).flatMap((s) => s.seoKeywords!);
  return [...new Set([...HOME_SEO_KEYWORDS_BASE, ...promoKeys])].join(', ');
}

/** Homepage meta description aligned with active promo banners. */
export function homeSeoDescription(isoDate = localIsoDate()): string {
  const christmas = HERO_SLIDE_DEFINITIONS.find((s) => s.id === 'christmas-2026');
  const christmasOn = christmas ? slideVisibleOn(christmas, isoDate) : false;
  const festive = christmasOn ? 'Merry Christmas — 20% off on all products. ' : '';
  return (
    `${festive}Welcome to Nizam Jewellers, ${SITE_SEO.locationLabel}: fine diamond rings, ` +
    'necklaces, earrings and pendants in 14K gold. BIS hallmark, GIA-certified diamonds, ' +
    'in-house workshop, WhatsApp quotes.'
  );
}

export const HERO_FACTS = [
  '20+ years of craft',
  'Export-quality workmanship',
  '18K, 14K and 9K gold',
  'Natural and laboratory-grown diamonds',
  'BIS hallmarked',
  'Insured pan-India delivery',
] as const;