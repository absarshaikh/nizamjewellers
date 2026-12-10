export {};

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
  NIZAM_GTM_ID?: string;
    /** Optional direct GA4 (only if not using GTM for GA). */
    NIZAM_GA4_ID?: string;
  }
}