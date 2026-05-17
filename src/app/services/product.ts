import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StateService } from './state';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private api = 'http://localhost/ecommerce-backend/api/products.php';
  private catApi = 'http://localhost/ecommerce-backend/api/categories.php';

  constructor(private http: HttpClient, private state: StateService) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ 'Authorization': `Bearer ${this.state.getToken()}` });
  }

  getProducts(filters?: { category?: number; search?: string }): Observable<any[]> {
    const params: string[] = [];
    if (filters?.category) params.push(`category=${filters.category}`);
    if (filters?.search) params.push(`search=${encodeURIComponent(filters.search)}`);
    const url = params.length ? `${this.api}?${params.join('&')}` : this.api;
    return this.http.get<any[]>(url);
  }

  getProduct(id: number): Observable<any> {
    return this.http.get<any>(`${this.api}?id=${id}`);
  }

  createProduct(data: any): Observable<any> {
    return this.http.post(this.api, data, { headers: this.headers() });
  }

  updateProduct(id: number, data: any): Observable<any> {
    return this.http.put(`${this.api}?id=${id}`, data, { headers: this.headers() });
  }

  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`${this.api}?id=${id}`, { headers: this.headers() });
  }

  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(this.catApi);
  }
}