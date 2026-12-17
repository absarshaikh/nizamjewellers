export interface RingSizeRow {
  indianSize: number;
  diameterMm: number;
  circumferenceMm: number;
  usSize: string;
}

/** Indian ring sizes with inside diameter and finger circumference (mm). */
export const RING_SIZE_CHART: RingSizeRow[] = [
  { indianSize: 7, diameterMm: 15.1, circumferenceMm: 47.4, usSize: '4.25' },
  { indianSize: 8, diameterMm: 15.3, circumferenceMm: 48.0, usSize: '4.50' },
  { indianSize: 9, diameterMm: 15.5, circumferenceMm: 48.7, usSize: '4.70' },
  { indianSize: 10, diameterMm: 15.9, circumferenceMm: 49.9, usSize: '5.25' },
  { indianSize: 11, diameterMm: 16.3, circumferenceMm: 51.2, usSize: '5.75' },
  { indianSize: 12, diameterMm: 16.5, circumferenceMm: 51.8, usSize: '6' },
  { indianSize: 13, diameterMm: 16.9, circumferenceMm: 53.1, usSize: '6.50' },
  { indianSize: 14, diameterMm: 17.3, circumferenceMm: 54.3, usSize: '7' },
  { indianSize: 15, diameterMm: 17.5, circumferenceMm: 55.0, usSize: '7.25' },
  { indianSize: 16, diameterMm: 17.9, circumferenceMm: 56.2, usSize: '7.75' },
  { indianSize: 17, diameterMm: 18.1, circumferenceMm: 58.8, usSize: '8.00' },
  { indianSize: 18, diameterMm: 18.5, circumferenceMm: 58.1, usSize: '8.50' },
  { indianSize: 19, diameterMm: 18.7, circumferenceMm: 58.7, usSize: '8.75' },
  { indianSize: 20, diameterMm: 19.2, circumferenceMm: 60.3, usSize: '9.25' },
  { indianSize: 21, diameterMm: 19.4, circumferenceMm: 60.9, usSize: '9.50' },
  { indianSize: 22, diameterMm: 19.8, circumferenceMm: 62.2, usSize: '10.00' },
  { indianSize: 23, diameterMm: 20.0, circumferenceMm: 62.8, usSize: '10.25' },
  { indianSize: 24, diameterMm: 20.4, circumferenceMm: 64.1, usSize: '10.75' },
  { indianSize: 25, diameterMm: 20.6, circumferenceMm: 64.7, usSize: '11.00' },
  { indianSize: 26, diameterMm: 21.0, circumferenceMm: 65.9, usSize: '11.50' },
];

export const RING_SIZE_GUIDE_MEDIA = {
  image: 'assets/images/guide/ring-size-guide.gif',
} as const;

export const RING_SIZE_GUIDE = {
  title: 'Find your ring size in 2 minutes',
  way1Title: 'Way 1: Use a ring that already fits',
  way1Steps: [
    'Take a ring that fits the finger you want to wear the new ring on.',
    'Put it on a ruler and measure straight across the inside, from inner edge to inner edge, in mm. Do not include the metal.',
    'Find that number in the Inside column of the chart below.',
  ],
  way2Title: 'Way 2: Measure your finger',
  way2Steps: [
    'Wrap a thin strip of paper or a thread around the base of your finger. It should be snug, not tight.',
    'Mark the spot where it meets itself.',
    'Lay it flat on a ruler and measure from the end to the mark, in mm.',
    'Find that number in the Around column of the chart below.',
  ],
  tipsTitle: 'Tips for the right fit',
  tips: [
    'Measure in the evening, when fingers are at their largest.',
    'Make sure the ring will slide over your knuckle.',
    "If you are between two sizes, choose the bigger one.",
    'Buying a gift? Borrow a ring they wear on that finger and use Way 1.',
    "Not sure? WhatsApp us a photo of your ring on a ruler, and we will tell you your size.",
  ],
} as const;