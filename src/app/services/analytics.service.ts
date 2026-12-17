import { Injectable, isDevMode } from '@angular/core';
import { ANALYTICS_CONFIG } from '../config/analytics.config';

export type AnalyticsEventParams = Record<
  string,
  string | number | boolean | undefined
>;

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private initialized = false;
  private clickListenerAttached = false;
  private lastPageUrl = '';

  private get gtmContainerId(): string {
    if (typeof window !== 'undefined' && window.NIZAM_GTM_ID?.trim()) {
      return window.NIZAM_GTM_ID.trim();
    }
    return ANALYTICS_CONFIG.gtmContainerId.trim();
  }

  private get measurementId(): string {
    if (typeof window !== 'undefined' && window.NIZAM_GA4_ID?.trim()) {
      return window.NIZAM_GA4_ID.trim();
    }
    return ANALYTICS_CONFIG.ga4MeasurementId.trim();
  }

  init(): void {
    if (this.initialized || typeof window === 'undefined') {
      return;
    }
    this.initialized = true;

    window.dataLayer = window.dataLayer ?? [];
    if (!window.gtag) {
      window.gtag = function gtag(...args: unknown[]) {
        window.dataLayer.push(args);
      };
    }

    const ga4 = this.measurementId;
    const gtm = this.gtmContainerId;
    if (ga4 && !gtm) {
      window.gtag('js', new Date());
      window.gtag('config', ga4, { send_page_view: false });
      this.injectGtagScript(ga4);
    }

    this.attachClickListener();
  }

  trackPageView(url: string): void {
    const normalized = url.startsWith('/') || url === '' ? url || '/' : `/${url}`;
    if (normalized === this.lastPageUrl) {
      return;
    }
    this.lastPageUrl = normalized;

    const pagePath = normalized.split('?')[0] || '/';
    const query = normalized.includes('?') ? normalized.slice(normalized.indexOf('?') + 1) : undefined;

    const section = pagePath.startsWith('/admin') ? 'admin' : 'site';
    const params: AnalyticsEventParams = {
      page_path: pagePath,
      page_query: query,
      page_location:
        typeof location !== 'undefined' ? `${location.origin}${normalized}` : normalized,
      page_title: typeof document !== 'undefined' ? document.title : '',
      page_section: section,
    };

    const productMatch = pagePath.match(/^\/product\/([^/]+)/);
    if (productMatch) {
      params['item_id'] = productMatch[1];
    }

    this.emit('page_view', params);
  }

  trackEvent(eventName: string, params?: AnalyticsEventParams): void {
    this.emit(eventName, {
      ...params,
      page_path: this.lastPageUrl.split('?')[0] || this.currentPath(),
    });
  }

  private emit(eventName: string, params?: AnalyticsEventParams): void {
    if (typeof window === 'undefined') {
      return;
    }

    const cleaned = params
      ? Object.fromEntries(
          Object.entries(params).filter(([, v]) => v !== undefined && v !== ''),
        )
      : {};

    if (this.gtmContainerId) {
      // GTM custom-event triggers only see object pushes with an `event` key.
      window.dataLayer.push({ event: eventName, ...cleaned });
    } else {
      window.gtag?.('event', eventName, cleaned);
    }

    if (isDevMode() && ANALYTICS_CONFIG.debugInDev) {
      // eslint-disable-next-line no-console
      console.debug('[analytics]', eventName, cleaned);
    }
  }

  private attachClickListener(): void {
    if (this.clickListenerAttached || typeof document === 'undefined') {
      return;
    }
    this.clickListenerAttached = true;

    document.addEventListener(
      'click',
      (event) => this.onDocumentClick(event),
      true,
    );
  }

  private onDocumentClick(event: MouseEvent): void {
    const raw = event.target;
    if (!(raw instanceof Element)) {
      return;
    }

    const el = this.clickTarget(raw);
    if (!el) {
      return;
    }

    const link = el.closest('a');
    const href = link?.getAttribute('href') ?? undefined;
    const text = this.elementLabel(el);
    const explicit = el.getAttribute('data-analytics-event');
    const eventName = explicit?.trim() || 'ui_click';

    const params: AnalyticsEventParams = {
      element_tag: el.tagName.toLowerCase(),
      element_id: el.id || undefined,
      element_role: el.getAttribute('role') ?? undefined,
      element_text: text,
      element_class: this.classSnippet(el),
      link_url: href,
      outbound: href ? this.isOutbound(href) : undefined,
      whatsapp: href?.includes('wa.me') || href?.includes('whatsapp.com'),
    };

    const trackId = el.getAttribute('data-analytics-id');
    if (trackId) {
      params['analytics_id'] = trackId;
    }

    this.emit(eventName, params);
  }

  private clickTarget(start: Element): Element | null {
    const interactive = start.closest(
      'a, button, input[type="button"], input[type="submit"], label, select, summary, [role="button"], [data-analytics-id]',
    );
    if (interactive) {
      return interactive;
    }
    if (start.closest('input, textarea')) {
      return start.closest('input, textarea');
    }
    return start;
  }

  private elementLabel(el: Element): string | undefined {
    const aria = el.getAttribute('aria-label');
    if (aria?.trim()) {
      return aria.trim().slice(0, 120);
    }
    const text = (el as HTMLElement).innerText?.replace(/\s+/g, ' ').trim();
    return text ? text.slice(0, 120) : undefined;
  }

  private classSnippet(el: Element): string | undefined {
    const cls = typeof el.className === 'string' ? el.className : '';
    const trimmed = cls.replace(/\s+/g, ' ').trim().slice(0, 120);
    return trimmed || undefined;
  }

  private isOutbound(href: string): boolean {
    if (href.startsWith('/') || href.startsWith('#') || href.startsWith('tel:')) {
      return false;
    }
    try {
      const url = new URL(href, location.origin);
      return url.origin !== location.origin;
    } catch {
      return false;
    }
  }

  private currentPath(): string {
    return typeof location !== 'undefined' ? location.pathname : '';
  }

  private injectGtagScript(measurementId: string): void {
    if (document.querySelector(`script[data-nizam-gtag="${measurementId}"]`)) {
      return;
    }
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${measurementId}`;
    script.setAttribute('data-nizam-gtag', measurementId);
    document.head.appendChild(script);
  }
}