import { CommonModule } from '@angular/common';
import { Component, HostListener, OnDestroy, OnInit, inject } from '@angular/core';
import { NavigationEnd, Router, RouterLink } from '@angular/router';
import { filter, Subscription } from 'rxjs';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, CommonModule],
  templateUrl: './navbar.component.html',
  styleUrls: ['./navbar.component.scss'],
})
export class NavbarComponent implements OnInit, OnDestroy {
  private readonly router = inject(Router);
  private navSub?: Subscription;

  currentPath = '';

  isScrolled = false;

  @HostListener('window:scroll')
  onScroll() {
    this.isScrolled = window.scrollY > 50;
  }

  mobileMenuOpen = false;

  ngOnInit(): void {
    this.syncPath();
    this.navSub = this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(() => this.syncPath());
  }

  ngOnDestroy(): void {
    this.navSub?.unsubscribe();
  }

  navLinkActive(path: string): boolean {
  const url = this.currentPath;

  if (path === '/') {
    return url === '/' || url === '';
  }
  if (path === '/products') {
    return url === '/products' || url.startsWith('/product/');
  }
  return url === path || url.startsWith(`${path}/`);
  }

  private syncPath(): void {
    const tree = this.router.parseUrl(this.router.url);
    const segments = tree.root.children['primary']?.segments ?? [];
    this.currentPath =
      segments.length === 0 ? '/' : `/${segments.map((s) => s.path).join('/')}`;
  }

toggleMobileMenu(): void {
  this.mobileMenuOpen = !this.mobileMenuOpen;
}

closeMobileMenu(): void {
  this.mobileMenuOpen = false;
}
}