import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { StateService } from '../../services/state';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, CommonModule],
  template: `
    <nav class="navbar">
      <div class="container nav-inner">
        <a routerLink="/catalog" class="logo">
          <i class="fas fa-shopping-bag"></i> ShopAO
        </a>

        <div class="nav-links">
          <a routerLink="/catalog" routerLinkActive="active">
            <i class="fas fa-store"></i> {{ t('shop') }}
          </a>
          <a routerLink="/cart" routerLinkActive="active" class="cart-link">
            <i class="fas fa-shopping-cart"></i>
            {{ t('cart') }}
            <span class="badge" *ngIf="state.cartCount() > 0">{{ state.cartCount() }}</span>
          </a>
          <a routerLink="/admin/dashboard" routerLinkActive="active" *ngIf="state.isAdmin()">
            <i class="fas fa-cog"></i> Admin
          </a>
        </div>

        <div class="nav-actions">
          <button class="icon-btn" (click)="toggleLang()">
            <i class="fas fa-globe"></i> {{ state.lang().toUpperCase() }}
          </button>

          <button class="icon-btn" (click)="toggleTheme()">
            <i class="fas" [class.fa-moon]="!state.dark()" [class.fa-sun]="state.dark()"></i>
          </button>

          <ng-container *ngIf="!state.isLoggedIn()">
            <a routerLink="/login" class="btn-outline">
              {{ t('login') }}
            </a>
          </ng-container>

          <ng-container *ngIf="state.isLoggedIn()">
            <span class="user-name">
              <i class="fas fa-user-circle"></i> {{ state.user()?.name }}
            </span>
            <button class="btn-primary" (click)="logout()">
              {{ t('logout') }}
            </button>
          </ng-container>
        </div>
      </div>
    </nav>
  `,
  styles: [`
    .navbar { background: var(--bg-card); border-bottom: 1px solid var(--border); box-shadow: var(--shadow); position: sticky; top: 0; z-index: 100; }
    .nav-inner { display: flex; align-items: center; justify-content: space-between; height: 64px; max-width: 1200px; margin: 0 auto; padding: 0 20px; }
    .logo { font-size: 22px; font-weight: 700; color: var(--primary); display: flex; align-items: center; gap: 8px; }
    .nav-links { display: flex; gap: 24px; align-items: center; }
    .nav-links a { color: var(--text-muted); font-size: 14px; font-weight: 500; transition: color 0.2s; display: flex; align-items: center; gap: 6px; position: relative; }
    .nav-links a.active, .nav-links a:hover { color: var(--primary); }
    .nav-actions { display: flex; align-items: center; gap: 12px; }
    .icon-btn { background: transparent; border: 1px solid var(--border); color: var(--text); padding: 6px 12px; border-radius: 8px; font-size: 13px; display: flex; align-items: center; gap: 6px; transition: all 0.2s; cursor: pointer; }
    .icon-btn:hover { border-color: var(--primary); color: var(--primary); }
    .user-name { font-size: 13px; color: var(--text-muted); display: flex; align-items: center; gap: 6px; }
    .badge { background: var(--primary); color: white; border-radius: 50%; width: 18px; height: 18px; font-size: 10px; display: inline-flex; align-items: center; justify-content: center; margin-left: 4px; }
    @media (max-width: 768px) { .nav-links { display: none; } }
  `]
})
export class NavbarComponent implements OnInit {

  private translations: any = {
    pt: { shop: 'Loja', cart: 'Carrinho', login: 'Entrar', logout: 'Sair' },
    en: { shop: 'Shop', cart: 'Cart', login: 'Login', logout: 'Logout' }
  };

  t(key: string): string {
    const lang = this.state.lang();
    return this.translations[lang]?.[key] || this.translations['pt'][key] || key;
  }

  constructor(
    public state: StateService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {}

  toggleTheme(): void {
    this.state.toggleTheme();
    this.cdr.detectChanges();
  }

  toggleLang(): void {
    this.state.toggleLang();
    this.cdr.detectChanges();
  }

  logout(): void {
    this.state.logout();
    this.router.navigate(['/login']);
  }
}