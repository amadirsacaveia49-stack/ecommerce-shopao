import { Injectable, signal, computed } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class StateService {
  private _user = signal<any>(null);
  private _cartCount = signal<number>(0);
  private _lang = signal<string>(localStorage.getItem('lang') || 'pt');
  private _dark = signal<boolean>(localStorage.getItem('theme') === 'dark');

  user = computed(() => this._user());
  cartCount = computed(() => this._cartCount());
  lang = computed(() => this._lang());
  dark = computed(() => this._dark());
  isLoggedIn = computed(() => !!this._user());
  isAdmin = computed(() => this._user()?.role === 'admin');

  constructor(private http: HttpClient) {
    this.init();
  }

  init(): void {
    const stored = localStorage.getItem('user');
    if (stored) {
      try { this._user.set(JSON.parse(stored)); } catch { }
    }
    if (this._dark()) {
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  }

  setUser(user: any, token: string): void {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    this._user.set(user);
    setTimeout(() => this.refreshCart(), 0);
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this._user.set(null);
    this._cartCount.set(0);
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  toggleTheme(): void {
    const isDark = !this._dark();
    this._dark.set(isDark);
    localStorage.setItem('theme', isDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : '');
  }

  toggleLang(): void {
    const newLang = this._lang() === 'pt' ? 'en' : 'pt';
    this._lang.set(newLang);
    localStorage.setItem('lang', newLang);
  }

  refreshCart(): void {
    const token = this.getToken();
    if (!token) { this._cartCount.set(0); return; }
    this.http.get<any>('http://localhost/ecommerce-backend/api/cart.php', {
      headers: new HttpHeaders({ 'Authorization': `Bearer ${token}` })
    }).subscribe({
      next: (res) => setTimeout(() => this._cartCount.set(res.items?.length || 0), 0),
      error: () => this._cartCount.set(0)
    });
  }

  setCartCount(n: number): void {
    setTimeout(() => this._cartCount.set(n), 0);
  }
}