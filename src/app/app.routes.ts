import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home/home.component';
import { CustomDesignComponent } from './pages/custom-design/custom-design.component';
import { ProductDetailComponent } from './components/product-details/product-details.component';
import { DiamondTryComponent } from './pages/diamond-try/diamond-try.component';
import { AboutComponent } from './pages/about-us/about-us.component';
import { FaqComponent } from './faq/faq.component';
import { ProductsComponent } from './pages/products/products.component';
import { NotFoundComponent } from './pages/not-found/not-found.component';
import { ContactComponent } from './pages/contact/contact.component';
import { AdminLoginComponent } from './pages/admin/admin-login.component';
import { AdminLayoutComponent } from './pages/admin/admin-layout.component';
import { AdminProductsComponent } from './pages/admin/admin-products.component';
import { AdminProductFormComponent } from './pages/admin/admin-product-form.component';
import { adminAuthGuard } from './guards/admin-auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'products', component: ProductsComponent },
  { path: 'custom-design', component: CustomDesignComponent },
  { path: 'product/:id', component: ProductDetailComponent },
  { path: 'try-diamond', component: DiamondTryComponent },
  { path: 'faq', component: FaqComponent },
  { path: 'about', component: AboutComponent },
  { path: 'contact', component: ContactComponent },
  { path: 'admin/login', component: AdminLoginComponent },
  {
    path: 'admin',
    component: AdminLayoutComponent,
    canActivate: [adminAuthGuard],
    children: [
      { path: '', component: AdminProductsComponent },
      { path: 'products/new', component: AdminProductFormComponent },
      { path: 'products/:id', component: AdminProductFormComponent },
    ],
  },
  { path: '**', component: NotFoundComponent },
];
