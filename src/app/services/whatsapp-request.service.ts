import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, timeout } from 'rxjs';
import { AnalyticsService } from './analytics.service';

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
      .pipe(timeout(REQUEST_TIMEOUT_MS));
  }

  /** Browsers block new tabs opened after an async request, so fall back to the current tab. */
  openWhatsApp(url: string, context?: { source?: string; item_id?: string }): void {
    this.analytics.trackEvent('whatsapp_open', {
      source: context?.source ?? 'link',
      item_id: context?.item_id,
    });
    const tab = window.open(url, '_blank');
    if (tab) {
      tab.opener = null;
    } else {
      window.location.href = url;
    }
  }
}
