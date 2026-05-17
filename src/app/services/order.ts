import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { StateService } from './state';

@Injectable({ providedIn: 'root' })
export class OrderService {
  private api = 'http://localhost/ecommerce-backend/api/orders.php';

  constructor(private http: HttpClient, private state: StateService) {}

  private headers(): HttpHeaders {
    return new HttpHeaders({ 'Authorization': `Bearer ${this.state.getToken()}` });
  }

  createOrder(): Observable<any> {
    return this.http.post(this.api, {}, { headers: this.headers() });
  }

  getOrders(): Observable<any[]> {
    return this.http.get<any[]>(this.api, { headers: this.headers() });
  }

  getOrder(id: number): Observable<any> {
    return this.http.get<any>(`${this.api}?id=${id}`, { headers: this.headers() });
  }

  updateStatus(id: number, status: string): Observable<any> {
    return this.http.put(`${this.api}?id=${id}`, { status }, { headers: this.headers() });
  }

  exportCsv(): void {
    window.open(`${this.api}?export=csv`, '_blank');
  }
}