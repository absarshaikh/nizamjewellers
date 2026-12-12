import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { ContactFloatComponent } from './components/contact-float/contact-float.component';
import { CookieConsentComponent } from './components/cookie-consent/cookie-consent.component';
import { SiteSchemaService } from './services/site-schema.service';
import { SeoService } from './services/seo.service';
import { AnalyticsService } from './services/analytics.service';
import { ProductsListScrollService } from './services/products-list-scroll.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    NavbarComponent,
    FooterComponent,
    ContactFloatComponent,
    CookieConsentComponent,
  ],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  isAdmin = false;

  constructor(
    private siteSchema: SiteSchemaService,
    private seo: SeoService,
    private analytics: AnalyticsService,
    private router: Router,
    productsListScroll: ProductsListScrollService,
  ) {
    productsListScroll.init();
    this.analytics.init();
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.isAdmin = event.urlAfterRedirects.startsWith('/admin');
        document.body.classList.toggle('admin-mode', this.isAdmin);
        this.seo.forRoute(event.urlAfterRedirects);
        this.analytics.trackPageView(event.urlAfterRedirects);
      });
  }

  ngOnInit(): void {
    this.siteSchema.injectLocalBusinessSchema();
    this.seo.forRoute(this.router.url);
  }
}
