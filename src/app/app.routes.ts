import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'products',
    loadComponent: () =>
      import('./pages/products/products.component').then((m) => m.ProductsComponent),
  },
  {
    path: 'custom-design',
    loadComponent: () =>
      import('./pages/custom-design/custom-design.component').then(
        (m) => m.CustomDesignComponent,
      ),
  },
  {
    path: 'product/:id',
    loadComponent: () =>
      import('./components/product-details/product-details.component').then(
        (m) => m.ProductDetailComponent,
      ),
  },
  {
    path: 'try-diamond',
    loadComponent: () =>
      import('./pages/diamond-try/diamond-try.component').then(
        (m) => m.DiamondTryComponent,
      ),
  },
  {
    path: 'faq',
    loadComponent: () => import('./faq/faq.component').then((m) => m.FaqComponent),
  },
  {
    path: 'about',
    loadComponent: () =>
      import('./pages/about-us/about-us.component').then((m) => m.AboutComponent),
  },
  {
    path: 'contact',
    loadComponent: () =>
      import('./pages/contact/contact.component').then((m) => m.ContactComponent),
  },
  ...['privacy-policy', 'terms', 'returns-policy', 'shipping-policy'].map(
    (slug) => ({
      path: slug,
      data: { policy: slug },
      loadComponent: () =>
        import('./pages/policy/policy.component').then((m) => m.PolicyComponent),
    }),
  ),
  {
    path: 'admin/login',
    loadComponent: () =>
      import('./pages/admin/admin-login.component').then((m) => m.AdminLoginComponent),
  },
  {
    path: 'admin',
    loadChildren: () =>
      import('./pages/admin/admin.routes').then((m) => m.ADMIN_ROUTES),
  },
  {
    path: '**',
    loadComponent: () =>
      import('./pages/not-found/not-found.component').then((m) => m.NotFoundComponent),
  },
];