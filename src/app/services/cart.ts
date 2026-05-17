import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { StateService } from './state';

@Injectable({ providedIn: 'root' })
export class CartService {
  private api = 'http://localhost/ecommerce-backend/api/cart.php';

  constructor(private http: HttpClient, private state: StateService) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ 'Authorization': `Bearer ${this.state.getToken()}` });
  }

  getCart(): Observable<any> {
    return this.http.get<any>(this.api, { headers: this.headers() });
  }

  addToCart(productId: number, quantity = 1): Observable<any> {
    return this.http.post(this.api, { product_id: productId, quantity }, { headers: this.headers() }).pipe(
      tap(() => this.state.refreshCart())
    );
  }

  updateItem(cartId: number, quantity: number): Observable<any> {
    return this.http.put(`${this.api}?id=${cartId}`, { quantity }, { headers: this.headers() }).pipe(
      tap(() => this.state.refreshCart())
    );
  }

  removeItem(cartId: number): Observable<any> {
    return this.http.delete(`${this.api}?id=${cartId}`, { headers: this.headers() }).pipe(
      tap(() => this.state.refreshCart())
    );
  }

  clearCart(): Observable<any> {
    return this.http.delete(`${this.api}?clear=1`, { headers: this.headers() }).pipe(
      tap(() => this.state.setCartCount(0))
    );
  }
}