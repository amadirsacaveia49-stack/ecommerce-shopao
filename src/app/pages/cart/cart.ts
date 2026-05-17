import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { CartService } from '../../services/cart';
import { StateService } from '../../services/state';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="cart-page container">
      <div class="page-header">
        <h1><i class="fas fa-shopping-cart"></i> {{ lang === 'pt' ? 'O meu carrinho' : 'My cart' }}</h1>
      </div>

      <div class="empty-state card" *ngIf="!state.isLoggedIn()">
        <i class="fas fa-lock"></i>
        <h3>{{ lang === 'pt' ? 'Precisas de entrar' : 'You need to login' }}</h3>
        <p>{{ lang === 'pt' ? 'Entra na tua conta para ver o carrinho' : 'Sign in to see your cart' }}</p>
        <a routerLink="/login" class="btn-primary">
          <i class="fas fa-sign-in-alt"></i> {{ lang === 'pt' ? 'Entrar' : 'Login' }}
        </a>
      </div>

      <div class="loading" *ngIf="state.isLoggedIn() && loading">
        <i class="fas fa-spinner fa-spin"></i>
        <p>{{ lang === 'pt' ? 'A carregar...' : 'Loading...' }}</p>
      </div>

      <div class="empty-state card" *ngIf="state.isLoggedIn() && !loading && items.length === 0">
        <i class="fas fa-shopping-cart"></i>
        <h3>{{ lang === 'pt' ? 'Carrinho vazio' : 'Empty cart' }}</h3>
        <p>{{ lang === 'pt' ? 'Ainda não adicionaste nenhum produto' : 'You have not added any products yet' }}</p>
        <a routerLink="/catalog" class="btn-primary">
          <i class="fas fa-store"></i> {{ lang === 'pt' ? 'Ir às compras' : 'Go shopping' }}
        </a>
      </div>

      <div class="cart-layout" *ngIf="state.isLoggedIn() && !loading && items.length > 0">
        <div class="cart-items">
          <div class="cart-item" *ngFor="let item of items">
            <div class="item-img">
              <i class="fas fa-image" *ngIf="!item.image_url"></i>
              <img *ngIf="item.image_url" [src]="item.image_url" [alt]="item.name" (error)="onImgError($event)"/>
            </div>
            <div class="item-info">
              <h3>{{ item.name }}</h3>
              <p class="unit-price">{{ item.price | number:'1.0-0' }} AOA {{ lang === 'pt' ? 'por unidade' : 'per unit' }}</p>
            </div>
            <div class="item-controls">
              <div class="item-quantity">
                <button (click)="updateQuantity(item, item.quantity - 1)" [disabled]="item.quantity <= 1 || updating === item.id">
                  <i class="fas fa-minus"></i>
                </button>
                <span>{{ item.quantity }}</span>
                <button (click)="updateQuantity(item, item.quantity + 1)" [disabled]="updating === item.id">
                  <i class="fas fa-plus"></i>
                </button>
              </div>
              <div class="item-subtotal">{{ item.subtotal | number:'1.0-0' }} AOA</div>
              <button class="remove-btn" (click)="removeItem(item.id)">
                <i class="fas fa-trash-alt"></i>
              </button>
            </div>
          </div>
        </div>

        <div class="cart-summary">
          <div class="summary-card">
            <h2>{{ lang === 'pt' ? 'Resumo da compra' : 'Order summary' }}</h2>
            <div class="summary-row">
              <span>{{ lang === 'pt' ? 'Produtos' : 'Products' }} ({{ items.length }})</span>
              <span>{{ total | number:'1.0-0' }} AOA</span>
            </div>
            <div class="summary-row">
              <span>{{ lang === 'pt' ? 'Entrega' : 'Delivery' }}</span>
              <span class="free">{{ lang === 'pt' ? 'Grátis' : 'Free' }}</span>
            </div>
            <div class="summary-total">
              <span>Total</span>
              <span>{{ total | number:'1.0-0' }} AOA</span>
            </div>
            <a routerLink="/checkout" class="btn-primary full">
              <i class="fas fa-lock"></i>
              {{ lang === 'pt' ? 'Finalizar compra' : 'Checkout' }}
            </a>
            <a routerLink="/catalog" class="btn-outline full">
              <i class="fas fa-arrow-left"></i>
              {{ lang === 'pt' ? 'Continuar a comprar' : 'Continue shopping' }}
            </a>
            <button class="clear-btn" (click)="clearCart()">
              <i class="fas fa-trash"></i>
              {{ lang === 'pt' ? 'Limpar carrinho' : 'Clear cart' }}
            </button>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .cart-page { padding: 32px 20px; max-width: 1200px; margin: 0 auto; }
    .page-header { margin-bottom: 24px; }
    .page-header h1 { font-size: 28px; font-weight: 700; display: flex; align-items: center; gap: 10px; }
    .empty-state { text-align: center; padding: 60px; color: var(--text-muted); max-width: 400px; margin: 0 auto; }
    .empty-state i { font-size: 56px; margin-bottom: 16px; display: block; color: var(--border); }
    .empty-state h3 { font-size: 20px; font-weight: 600; margin-bottom: 8px; color: var(--text); }
    .empty-state p { margin-bottom: 24px; font-size: 14px; }
    .loading { text-align: center; padding: 60px; color: var(--primary); }
    .loading i { font-size: 36px; display: block; margin-bottom: 12px; }
    .cart-layout { display: grid; grid-template-columns: 1fr 340px; gap: 24px; align-items: start; }
    .cart-items { display: flex; flex-direction: column; gap: 12px; }
    .cart-item { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; display: flex; align-items: center; gap: 16px; }
    .item-img { width: 80px; height: 80px; border-radius: 8px; background: var(--bg); display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; color: var(--border); font-size: 24px; }
    .item-img img { width: 100%; height: 100%; object-fit: cover; }
    .item-info { flex: 1; min-width: 0; }
    .item-info h3 { font-size: 15px; font-weight: 600; margin-bottom: 4px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .unit-price { font-size: 13px; color: var(--text-muted); }
    .item-controls { display: flex; align-items: center; gap: 16px; flex-shrink: 0; }
    .item-quantity { display: flex; align-items: center; gap: 10px; background: var(--bg); border: 1px solid var(--border); border-radius: 8px; padding: 6px 12px; }
    .item-quantity button { background: none; border: none; color: var(--text); font-size: 12px; padding: 2px 4px; cursor: pointer; }
    .item-quantity button:disabled { opacity: 0.3; cursor: not-allowed; }
    .item-quantity span { font-weight: 700; min-width: 24px; text-align: center; font-size: 15px; }
    .item-subtotal { font-weight: 700; color: var(--primary); font-size: 16px; min-width: 110px; text-align: right; }
    .remove-btn { background: none; border: none; color: #dc2626; font-size: 16px; padding: 8px; cursor: pointer; opacity: 0.6; transition: opacity 0.2s; }
    .remove-btn:hover { opacity: 1; }
    .summary-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 24px; position: sticky; top: 80px; }
    .summary-card h2 { font-size: 18px; font-weight: 700; margin-bottom: 20px; }
    .summary-row { display: flex; justify-content: space-between; margin-bottom: 12px; font-size: 14px; color: var(--text-muted); }
    .free { color: #16a34a; font-weight: 600; }
    .summary-total { display: flex; justify-content: space-between; border-top: 2px solid var(--border); padding-top: 16px; margin: 16px 0; font-size: 20px; font-weight: 700; color: var(--text); }
    .full { width: 100%; padding: 12px; text-align: center; display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 10px; border-radius: 8px; }
    .clear-btn { width: 100%; background: none; border: none; color: var(--text-muted); font-size: 13px; margin-top: 4px; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; padding: 8px; }
    .clear-btn:hover { color: #dc2626; }
    @media (max-width: 768px) { .cart-layout { grid-template-columns: 1fr; } .item-controls { flex-wrap: wrap; } }
  `]
})
export class CartComponent implements OnInit {
  items: any[] = [];
  total = 0;
  loading = false;
  updating: number | null = null;
  lang = 'pt';

  constructor(
    public state: StateService,
    private cartService: CartService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.lang = this.state.lang();
    if (this.state.isLoggedIn()) {
      setTimeout(() => { this.loadCart(); }, 0);
    }
  }

  loadCart(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.cartService.getCart().subscribe({
      next: (res) => {
        this.items = res.items;
        this.total = res.total;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  updateQuantity(item: any, qty: number): void {
    if (qty < 1) return;
    this.updating = item.id;
    this.cartService.updateItem(item.id, qty).subscribe({
      next: () => { this.updating = null; this.loadCart(); },
      error: () => { this.updating = null; this.cdr.detectChanges(); }
    });
  }

  removeItem(cartId: number): void {
    this.cartService.removeItem(cartId).subscribe({ next: () => this.loadCart() });
  }

  clearCart(): void {
    this.cartService.clearCart().subscribe({
      next: () => { this.items = []; this.total = 0; this.cdr.detectChanges(); }
    });
  }

  onImgError(event: any): void { event.target.style.display = 'none'; }
}