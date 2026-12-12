import { SITE_CONTACT } from './site-contact';

export interface PolicySection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface PolicyPage {
  slug: string;
  title: string;
  metaDescription: string;
  intro: string;
  sections: PolicySection[];
}

export const POLICY_BUSINESS = {
  legalName: 'Nizam Jewellers & Co',
  address: 'Shanti Nagar, Mira Road East, Thane, Maharashtra 401107, India',
  gstin: '27FKMPS2241L1ZL',
  udyam: 'UDYAM-MH-33-0845724',
  bis: SITE_CONTACT.bisHallmarkLicense,
  phone: SITE_CONTACT.phoneDisplay,
  email: SITE_CONTACT.email,
  lastUpdated: '12 December 2026',
};

const B = POLICY_BUSINESS;

const contactBlock: PolicySection = {
  heading: 'Contact us and complaints',
  paragraphs: [
    `${B.legalName}, ${B.address}.`,
    `For questions, complaints or grievances about orders, hallmark, delivery, returns or privacy, contact us on WhatsApp or phone ${B.phone}, or email ${B.email}. There is no separate grievance officer — our workshop team handles enquiries directly.`,
    'We aim to acknowledge complaints within 48 hours and resolve them within 30 days where possible.',
  ],
};

export const POLICY_PAGES: Record<string, PolicyPage> = {
  'privacy-policy': {
    slug: 'privacy-policy',
    title: 'Privacy Policy',
    metaDescription:
      'How Nizam Jewellers collects, uses and protects your personal information.',
    intro:
      'This policy explains what personal information we collect when you use this website or contact us, and how we use and protect it.',
    sections: [
      {
        heading: 'Information we collect',
        bullets: [
          'Details you give us: name, mobile / WhatsApp number, email, ring size, design preferences and messages.',
          'Reference photos or sketches you upload with a custom design request.',
          'Order details: product, specifications, delivery address and invoice information.',
          'Basic usage data (pages visited, device and browser type) through analytics tools such as Google Tag Manager / Google Analytics.',
        ],
      },
      {
        heading: 'How we use it',
        bullets: [
          'To reply to enquiries and prepare quotes on WhatsApp, phone or email.',
          'To make, invoice and deliver your order, and to provide after-sales service and buyback.',
          'To meet legal obligations (GST, BIS hallmarking records).',
          'To understand how visitors use the site and improve it.',
        ],
        paragraphs: ['We do not sell your personal information.'],
      },
      {
        heading: 'Sharing',
        paragraphs: [
          'We share information only where needed: with our delivery partner (Sequel Logistics) to ship your order, with diamond laboratories (GIA / IGI) when you ask for a certificate, with payment and hosting providers, and with authorities where required by law.',
        ],
      },
      {
        heading: 'Retention',
        paragraphs: [
          'Uploaded reference photos are kept for up to 30 days and then deleted. Order and invoice records are kept as long as required by tax law. Enquiries that do not turn into orders are deleted when no longer needed.',
        ],
      },
      {
        heading: 'Cookies and analytics',
        paragraphs: [
          'With your permission, the site uses Google Analytics cookies (through Google Tag Manager) to understand how visitors use it. Analytics cookies are not set until you click Accept on the cookie banner. If you decline, Google receives only anonymous, cookieless signals. We do not use advertising cookies.',
          'You can change your choice at any time with the "Cookie settings" link in the footer, or block or delete cookies in your browser settings; the site will still work.',
        ],
      },
      {
        heading: 'Your rights',
        paragraphs: [
          'Under the Digital Personal Data Protection Act, 2023 you may ask to access, correct or delete your personal data, or withdraw consent, by contacting us using the details below.',
        ],
      },
      contactBlock,
    ],
  },

  terms: {
    slug: 'terms',
    title: 'Terms & Conditions',
    metaDescription:
      'Terms for ordering jewellery from Nizam Jewellers — quotes, payment, pricing and custom orders.',
    intro: `These terms apply when you use this website or place an order with ${B.legalName}. By placing an order you agree to them.`,
    sections: [
      {
        heading: 'About us',
        bullets: [
          `${B.legalName}, ${B.address}.`,
          `GSTIN ${B.gstin} · BIS registration ${B.bis} · Udyam ${B.udyam}.`,
        ],
      },
      {
        heading: 'Products and images',
        paragraphs: [
          'Photos show the design; colour, sparkle and size may look slightly different on screen. Each piece is finished by hand, so gold and diamond weights shown are approximate. Exact weights are measured when the piece is finished and shown on your invoice.',
        ],
      },
      {
        heading: 'Quotes and pricing',
        bullets: [
          'Prices are quoted on WhatsApp based on gold purity and weight, diamonds or gemstones, making charges and GST.',
          "Gold is priced at the day's rate. A quote is valid only for the day it is given unless we confirm otherwise.",
          'Your final bill is calculated on the actual finished weights.',
          'Diamond certificates (GIA for natural, IGI for laboratory-grown) are optional and charged extra.',
        ],
      },
      {
        heading: 'Orders and payment',
        bullets: [
          "An order is confirmed when we receive a 50% advance. The advance locks the day's gold rate for your order.",
          'The balance is payable before dispatch. We accept UPI and bank transfer.',
          `We share payment details only from our official WhatsApp number ${B.phone}. Do not pay to any other number or account claiming to be us.`,
          'A GST invoice is issued with every order.',
        ],
      },
      {
        heading: 'Making time and changes',
        paragraphs: [
          'Most pieces are ready in 1–2 weeks from confirmation; complex custom designs or specially sourced certified diamonds may take longer. Changes after confirmation depend on how far production has gone and may affect price and timing.',
        ],
      },
      {
        heading: 'Cancellation',
        paragraphs: [
          'Because every piece is made to order, an order cannot be cancelled once production has started. If you cancel before production starts, the advance is refunded after deducting any costs already incurred (for example gold already purchased at the locked rate or diamonds sourced for you).',
        ],
      },
      {
        heading: 'Returns, delivery and buyback',
        paragraphs: [
          'See our Return & Refund Policy and Shipping Policy. Lifetime buyback terms are described in the Return & Refund Policy.',
        ],
      },
      {
        heading: 'Governing law',
        paragraphs: [
          'These terms are governed by the laws of India. Courts in Thane, Maharashtra have jurisdiction.',
        ],
      },
      contactBlock,
    ],
  },

  'returns-policy': {
    slug: 'returns-policy',
    title: 'Return, Refund & Buyback Policy',
    metaDescription:
      'Returns, defect repairs and lifetime buyback for jewellery from Nizam Jewellers.',
    intro:
      'Our jewellery is made to order, so standard returns do not apply. We stand behind our craftsmanship as set out below.',
    sections: [
      {
        heading: 'Bespoke (made from scratch) jewellery',
        paragraphs: [
          'Bespoke pieces are not returnable. If there is a manufacturing defect, or the finished piece does not match the design we agreed, message us on WhatsApp within 7 days of delivery. We will repair or remake it in our workshop within 15 days of receiving it back.',
        ],
      },
      {
        heading: 'Customised catalogue designs',
        paragraphs: [
          'For existing designs you have changed (for example gold purity, colour or diamond type), returns apply only to manufacturing defects. Report any structural or manufacturing flaw within 7 days of delivery and we will repair or resolve it within 15 days of receiving the piece back.',
        ],
      },
      {
        heading: 'Not covered',
        bullets: [
          'Damage from accidents, misuse, alterations by others or normal wear.',
          'Small differences in weight from the approximate weight shown (the invoice reflects actual weight).',
          'Change of mind after production has started.',
        ],
      },
      {
        heading: 'Refunds',
        paragraphs: [
          'Where a refund is agreed, it is paid to the original payment method / bank account within 7–10 working days.',
        ],
      },
      {
        heading: 'Lifetime buyback',
        bullets: [
          "Gold: bought back for life at 100% of its value at the day's gold rate, based on net gold weight and purity.",
          'Diamonds (natural, colour-treated or laboratory-grown): 75% of our current price for the same diamonds.',
          'Making charges and GST are not refundable.',
          'The original invoice (and certificate, if any) is required. The piece is checked and tested, and all stones must be present.',
        ],
      },
      contactBlock,
    ],
  },

  'shipping-policy': {
    slug: 'shipping-policy',
    title: 'Shipping & Delivery Policy',
    metaDescription:
      'Insured pan-India delivery of Nizam Jewellers orders through Sequel Logistics.',
    intro: 'We deliver across India and also welcome collection from our workshop by appointment.',
    sections: [
      {
        heading: 'Delivery partner',
        paragraphs: [
          'Orders are shipped through Sequel Logistics, a specialist carrier for gold, diamonds and jewellery. Every parcel is carefully packed and insured in transit.',
        ],
      },
      {
        heading: 'Timelines',
        paragraphs: [
          'Delivery time is in addition to making time (usually 1–2 weeks). Once your piece is ready and the balance is paid, delivery usually takes [3–7] working days depending on your city. Share your city and pin code and we will confirm the timeline.',
        ],
      },
      {
        heading: 'Charges',
        paragraphs: ['Shipping and insurance charges, if any, are included in your quote.'],
      },
      {
        heading: 'Receiving your parcel',
        bullets: [
          'Identity verification and an OTP / signature may be required at delivery.',
          'Do not accept a parcel that looks tampered with or damaged — refuse it and contact us immediately.',
          'Please record an unboxing video; it helps us resolve any issue quickly.',
        ],
      },
      {
        heading: 'Collection',
        paragraphs: ['You may collect your order from our Mira Road workshop by appointment.'],
      },
      contactBlock,
    ],
  },
};