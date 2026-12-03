import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { CatalogProduct } from '../data/product-catalog.model';
import { AdminAuthService } from './admin-auth.service';

@Injectable({ providedIn: 'root' })
export class AdminApiService {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AdminAuthService);

  private headers(): HttpHeaders {
    const token = this.auth.token;
    return new HttpHeaders(token ? { Authorization: `Bearer ${token}` } : {});
  }

  listProducts(): Observable<CatalogProduct[]> {
    return this.http.get<CatalogProduct[]>('/api/admin/products', {
      headers: this.headers(),
    });
  }

  getProduct(id: string): Observable<CatalogProduct> {
    return this.http.get<CatalogProduct>(`/api/admin/products/${id}`, {
      headers: this.headers(),
    });
  }

  saveProduct(form: FormData, id?: string): Observable<CatalogProduct> {
    const options = { headers: this.headers() };
    if (id) {
      return this.http.put<CatalogProduct>(`/api/admin/products/${id}`, form, options);
    }
    return this.http.post<CatalogProduct>('/api/admin/products', form, options);
  }

  deleteProduct(id: string): Observable<{ ok: boolean }> {
    return this.http.delete<{ ok: boolean }>(`/api/admin/products/${id}`, {
      headers: this.headers(),
    });
  }
}
