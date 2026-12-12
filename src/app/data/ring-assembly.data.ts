/** Scroll progress thresholds for each of the seven steps (matches nizamjewellers.in). */
export const RING_ASSEMBLY_STAGE_THRESHOLDS = [
  0, 0.14, 0.28, 0.46, 0.6, 0.78, 0.9,
] as const;

export const RING_ASSEMBLY_FILM = {
  frameCount: 180,
  framesPerSheet: 12,
  sheetCols: 4,
  frameSizePx: 720,
  sheetCount: 15,
  sheetPath: (index: number) => `assets/film/r3-${index}.webp`,
} as const;

export interface RingAssemblyStep {
  title: string;
  detail: string;
}

export const RING_ASSEMBLY_STEPS: RingAssemblyStep[] = [
  {
    title: 'A rough diamond',
    detail:
      'Every stone starts as a rough crystal, chosen for its colour and clarity.',
  },
  {
    title: 'Cut and polished',
    detail:
      'It is cut into a round brilliant, facet by facet, so it catches the light.',
  },
  {
    title: 'Gold, cast in our workshop',
    detail:
      'The band is cast in 18K, 14K or 9K gold and polished by hand.',
  },
  {
    title: 'The setting rises',
    detail: 'Claws and a halo are built up to cradle the centre stone.',
  },
  {
    title: 'Every diamond set by hand',
    detail:
      'Our setters place each small diamond in the halo and along the shoulders.',
  },
  {
    title: 'The centre stone, locked in',
    detail:
      'The claws close over the stone, and the gold is BIS hallmarked.',
  },
  {
    title: 'Your ring',
    detail:
      'Made for you by Nizam Jewellers, in the gold and diamonds you choose.',
  },
];