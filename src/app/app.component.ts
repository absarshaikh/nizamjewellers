import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';
import { NavbarComponent } from './components/navbar/navbar.component';
import { FooterComponent } from './components/footer/footer.component';
import { ContactFloatComponent } from './components/contact-float/contact-float.component';
import { SiteSchemaService } from './services/site-schema.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent, FooterComponent, ContactFloatComponent],
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.scss'],
})
export class AppComponent implements OnInit {
  isAdmin = false;

  constructor(
    private siteSchema: SiteSchemaService,
    private router: Router,
  ) {
    this.router.events
      .pipe(filter((event): event is NavigationEnd => event instanceof NavigationEnd))
      .subscribe((event) => {
        this.isAdmin = event.urlAfterRedirects.startsWith('/admin');
        document.body.classList.toggle('admin-mode', this.isAdmin);
      });
  }

  ngOnInit(): void {
    this.siteSchema.injectLocalBusinessSchema();
  }
}
