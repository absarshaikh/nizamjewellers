/**
 * GTM loads from index.html. App events use gtag() → dataLayer.
 * Optional: set ga4MeasurementId (or window.NIZAM_GA4_ID) for direct gtag.js without GTM.
 */
export const ANALYTICS_CONFIG = {
  gtmContainerId: 'GTM-MKGMH5PJ',
  ga4MeasurementId: '' as string,
  debugInDev: true,
} as const;