import { Component, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Must match the key read by the consent defaults in index.html. */
const CONSENT_KEY = 'nj-cookie-consent';

type ConsentChoice = 'granted' | 'denied';

@Component({
  selector: 'app-cookie-consent',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './cookie-consent.component.html',
  styleUrls: ['./cookie-consent.component.scss'],
})
export class CookieConsentComponent implements OnInit {
  visible = false;

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    try {
      this.visible = !localStorage.getItem(CONSENT_KEY);
    } catch {
      this.visible = true;
    }
    window.addEventListener('nj-cookie-settings', () => (this.visible = true));
  }

  accept(): void {
    this.choose('granted');
  }

  decline(): void {
    this.choose('denied');
  }

  private choose(choice: ConsentChoice): void {
    try {
      localStorage.setItem(CONSENT_KEY, choice);
    } catch {
      /* private mode: choice applies to this visit only */
    }
    window.gtag?.('consent', 'update', { analytics_storage: choice });
    this.visible = false;
  }
}