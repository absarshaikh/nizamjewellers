import { Injectable, inject } from '@angular/core';
import { NavigationStart, Router } from '@angular/router';

const SCROLL_KEY = 'nj-products-list-scroll';
const RESTORE_KEY = 'nj-products-list-restore';
const QUERY_KEY = 'nj-products-list-query';

export interface ProductsListReturnQuery {
  category?: string;
  q?: string;
}

/** Saves /products scroll when opening a product; restores when returning from detail. */
@Injectable({ providedIn: 'root' })
export class ProductsListScrollService {
  private readonly router = inject(Router);
  private wired = false;

  init(): void {
    if (this.wired || typeof window === 'undefined') return;
    this.wired = true;

    this.router.events.subscribe((event) => {
      if (!(event instanceof NavigationStart)) return;
      const from = this.routePath(this.router.url);
      const to = this.routePath(event.url);

      if (from === '/products' && to.startsWith('/product/')) {
        sessionStorage.setItem(SCROLL_KEY, String(window.scrollY));
        sessionStorage.setItem(RESTORE_KEY, '1');
        return;
      }

      if (to === '/products' && !from.startsWith('/product/')) {
        sessionStorage.removeItem(RESTORE_KEY);
        sessionStorage.removeItem(SCROLL_KEY);
      }
    });
  }

  consumeScrollTop(): number | null {
    if (sessionStorage.getItem(RESTORE_KEY) !== '1') return null;
    sessionStorage.removeItem(RESTORE_KEY);
    const raw = sessionStorage.getItem(SCROLL_KEY);
    sessionStorage.removeItem(SCROLL_KEY);
    if (!raw) return null;
    const y = Number(raw);
    return Number.isFinite(y) ? y : null;
  }

  saveReturnQuery(category: string, search: string): void {
    const payload: ProductsListReturnQuery = {};
    if (category && category !== 'all') payload.category = category;
    if (search.trim()) payload.q = search.trim();
    sessionStorage.setItem(QUERY_KEY, JSON.stringify(payload));
  }

  peekReturnQuery(): ProductsListReturnQuery {
    const raw = sessionStorage.getItem(QUERY_KEY);
    if (!raw) return {};
    try {
      return JSON.parse(raw) as ProductsListReturnQuery;
    } catch {
      return {};
    }
  }

  clearReturnQuery(): void {
    sessionStorage.removeItem(QUERY_KEY);
  }

  restoreScrollTop(y: number): void {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        window.scrollTo(0, y);
      });
    });
  }

  private routePath(url: string): string {
    return url.split('?')[0].split('#')[0];
  }
}