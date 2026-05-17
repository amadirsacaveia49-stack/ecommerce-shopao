import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { StateService } from './state';
 
@Injectable({ providedIn: 'root' })
export class AuthService {
  private api = 'http://localhost/ecommerce-backend/api/auth.php';
 
  constructor(private http: HttpClient, private state: StateService) {}
 
  register(data: { name: string; email: string; password: string }): Observable<any> {
    return this.http.post(`${this.api}?action=register`, data).pipe(
      tap((res: any) => {
        if (res.token) this.state.setUser(res.user, res.token);
      })
    );
  }
 
  login(data: { email: string; password: string }): Observable<any> {
    return this.http.post(`${this.api}?action=login`, data).pipe(
      tap((res: any) => {
        if (res.token) this.state.setUser(res.user, res.token);
      })
    );
  }
 
  forgotPassword(email: string): Observable<any> {
    return this.http.post(`${this.api}?action=forgot`, { email });
  }
 
  resetPassword(token: string, password: string): Observable<any> {
    return this.http.post(`${this.api}?action=reset`, { token, password });
  }
 
  logout(): void {
    this.state.logout();
  }
}