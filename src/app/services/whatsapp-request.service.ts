import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map, timeout } from 'rxjs';
import { SITE_CONTACT } from '../data/site-contact';
import { AnalyticsService } from './analytics.service';

/** Always use shop number from site-contact (API env may be stale). */
export function normalizeWhatsAppShareUrl(url: string): string {
  const phone = SITE_CONTACT.whatsappNumber.replace(/\D/g, '');
  try {
    const parsed = new URL(url);
    const text = parsed.searchParams.get('text');
    if (text !== null) {
      return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    }
  } catch {
    /* ignore */
  }
  return `https://wa.me/${phone}`;
}

export interface WhatsappRequestResult {
  id: string;
  imageUrl: string;
  message: string;
  whatsappShareUrl: string;
}

const REQUEST_TIMEOUT_MS = 30000;

@Injectable({ providedIn: 'root' })
export class WhatsappRequestService {
  private readonly http = inject(HttpClient);
  private readonly analytics = inject(AnalyticsService);

  submit(formData: FormData): Observable<{ data: WhatsappRequestResult }> {
    return this.http
      .post<{ data: WhatsappRequestResult }>('/api/whatsapp/request', formData)
      .pipe(
        timeout(REQUEST_TIMEOUT_MS),
        map((res) => ({
          ...res,
          data: {
            ...res.data,
            whatsappShareUrl: normalizeWhatsAppShareUrl(res.data.whatsappShareUrl),
          },
        })),
      );
  }

  /** Browsers block new tabs opened after an async request, so fall back to the current tab. */
  openWhatsApp(url: string, context?: { source?: string; item_id?: string }): void {
    const shareUrl = normalizeWhatsAppShareUrl(url);
    this.analytics.trackEvent('whatsapp_open', {
      source: context?.source ?? 'link',
      item_id: context?.item_id,
    });
    const tab = window.open(shareUrl, '_blank');
    if (tab) {
      tab.opener = null;
    } else {
      window.location.href = shareUrl;
    }
  }
}
