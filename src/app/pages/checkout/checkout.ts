import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, Router } from '@angular/router';
import { OrderService } from '../../services/order';
import { CartService } from '../../services/cart';
import { StateService } from '../../services/state';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="checkout-page container">
      <h1>{{ t('title') }}</h1>

      <div class="loading" *ngIf="loading">
        <i class="fas fa-spinner fa-spin"></i>
        <p>{{ t('loading') }}</p>
      </div>

      <div class="success-state card" *ngIf="orderPlaced">
        <i class="fas fa-check-circle"></i>
        <h2>{{ t('confirmed') }}</h2>
        <p>{{ t('success_msg') }}</p>
        <p class="order-id">{{ t('order') }} #{{ orderId }}</p>
        <a routerLink="/catalog" class="btn-primary">
          <i class="fas fa-store"></i> {{ t('continue') }}
        </a>
      </div>

      <div class="checkout-layout" *ngIf="!loading && !orderPlaced">
        <div class="order-summary card">
          <h2>{{ t('summary') }}</h2>
          <div class="order-items">
            <div class="order-item" *ngFor="let item of cartItems">
              <div class="item-img">
                <i class="fas fa-image" *ngIf="!item.image_url"></i>
                <img *ngIf="item.image_url" [src]="item.image_url" [alt]="item.name" (error)="onImgError($event)"/>
              </div>
              <div class="item-details">
                <span class="item-name">{{ item.name }}</span>
                <span class="item-qty">x{{ item.quantity }}</span>
              </div>
              <span class="item-price">{{ item.subtotal | number:'1.0-0' }} AOA</span>
            </div>
          </div>
          <div class="order-total">
            <span>Total</span>
            <span class="total-value">{{ total | number:'1.0-0' }} AOA</span>
          </div>
        </div>

        <div class="checkout-actions card">
          <h2>{{ t('confirm') }}</h2>

          <div class="alert error" *ngIf="error">
            <i class="fas fa-exclamation-circle"></i> {{ error }}
          </div>

          <div class="user-info">
            <i class="fas fa-user-circle"></i>
            <div>
              <p class="user-name">{{ state.user()?.name }}</p>
              <p class="user-email">{{ state.user()?.email }}</p>
            </div>
          </div>

          <div class="payment-method">
            <h3>{{ t('payment') }}</h3>
            <div class="payment-option active">
              <i class="fas fa-money-bill-wave"></i>
              {{ t('cash') }}
              <i class="fas fa-check check-icon"></i>
            </div>
          </div>

          <button class="btn-primary full" (click)="placeOrder()" [disabled]="placing">
            <i class="fas fa-spinner fa-spin" *ngIf="placing"></i>
            <i class="fas fa-check" *ngIf="!placing"></i>
            {{ placing ? t('placing') : t('place_order') }}
          </button>

          <a routerLink="/cart" class="btn-outline full" style="margin-top:10px; text-align:center; display:flex; align-items:center; justify-content:center; gap:8px;">
            <i class="fas fa-arrow-left"></i> {{ t('back') }}
          </a>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .checkout-page { padding: 32px 20px; max-width: 1200px; margin: 0 auto; }
    .checkout-page h1 { font-size: 28px; font-weight: 700; margin-bottom: 24px; }
    .loading { text-align: center; padding: 60px; color: var(--primary); }
    .loading i { font-size: 36px; display: block; margin-bottom: 12px; }
    .success-state { text-align: center; padding: 60px; max-width: 480px; margin: 0 auto; }
    .success-state i { font-size: 64px; color: #16a34a; margin-bottom: 16px; display: block; }
    .success-state h2 { font-size: 24px; font-weight: 700; margin-bottom: 8px; }
    .success-state p { color: var(--text-muted); margin-bottom: 8px; }
    .order-id { font-weight: 700; color: var(--primary); font-size: 18px; margin-bottom: 24px !important; }
    .checkout-layout { display: grid; grid-template-columns: 1fr 380px; gap: 24px; align-items: start; }
    .order-summary { padding: 24px; }
    .order-summary h2 { font-size: 18px; font-weight: 700; margin-bottom: 20px; }
    .order-items { display: flex; flex-direction: column; gap: 16px; margin-bottom: 20px; }
    .order-item { display: flex; align-items: center; gap: 12px; }
    .item-img { width: 56px; height: 56px; border-radius: 8px; background: var(--bg); display: flex; align-items: center; justify-content: center; overflow: hidden; flex-shrink: 0; color: var(--border); }
    .item-img img { width: 100%; height: 100%; object-fit: cover; }
    .item-details { flex: 1; display: flex; flex-direction: column; }
    .item-name { font-size: 14px; font-weight: 500; }
    .item-qty { font-size: 12px; color: var(--text-muted); }
    .item-price { font-weight: 600; color: var(--primary); white-space: nowrap; }
    .order-total { display: flex; justify-content: space-between; border-top: 1px solid var(--border); padding-top: 16px; font-weight: 700; font-size: 18px; }
    .total-value { color: var(--primary); }
    .checkout-actions { padding: 24px; position: sticky; top: 80px; }
    .checkout-actions h2 { font-size: 18px; font-weight: 700; margin-bottom: 20px; }
    .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; display: flex; align-items: center; gap: 8px; }
    .alert.error { background: #fee2e2; color: #dc2626; }
    .user-info { display: flex; align-items: center; gap: 12px; background: var(--bg); border: 1px solid var(--border); border-radius: 10px; padding: 14px; margin-bottom: 20px; }
    .user-info > i { font-size: 32px; color: var(--primary); }
    .user-name { font-weight: 600; font-size: 15px; }
    .user-email { font-size: 12px; color: var(--text-muted); }
    .payment-method { margin-bottom: 24px; }
    .payment-method h3 { font-size: 13px; font-weight: 600; margin-bottom: 12px; color: var(--text-muted); text-transform: uppercase; }
    .payment-option { display: flex; align-items: center; gap: 10px; border: 2px solid var(--primary); border-radius: 10px; padding: 12px 16px; font-size: 14px; font-weight: 500; color: var(--primary); background: rgba(230,57,70,0.05); }
    .check-icon { margin-left: auto; }
    .full { width: 100%; padding: 12px; text-align: center; display: flex; align-items: center; justify-content: center; gap: 8px; border-radius: 8px; }
    @media (max-width: 768px) { .checkout-layout { grid-template-columns: 1fr; } }
  `]
})
export class CheckoutComponent implements OnInit {
  cartItems: any[] = [];
  total = 0;
  loading = false;
  placing = false;
  orderPlaced = false;
  orderId: number | null = null;
  error = '';

  private translations: any = {
    pt: {
      title: 'Finalizar compra',
      loading: 'A carregar...',
      confirmed: 'Pedido confirmado!',
      success_msg: 'O teu pedido foi realizado com sucesso.',
      order: 'Pedido',
      continue: 'Continuar a comprar',
      summary: 'Resumo do pedido',
      confirm: 'Confirmar pedido',
      payment: 'Método de pagamento',
      cash: 'Pagamento na entrega',
      place_order: 'Confirmar pedido',
      placing: 'A processar...',
      back: 'Voltar ao carrinho',
      error: 'Erro ao fazer pedido',
    },
    en: {
      title: 'Checkout',
      loading: 'Loading...',
      confirmed: 'Order confirmed!',
      success_msg: 'Your order was placed successfully.',
      order: 'Order',
      continue: 'Continue shopping',
      summary: 'Order summary',
      confirm: 'Confirm order',
      payment: 'Payment method',
      cash: 'Cash on delivery',
      place_order: 'Place order',
      placing: 'Processing...',
      back: 'Back to cart',
      error: 'Order error',
    }
  };

  t(key: string): string {
    const lang = this.state.lang();
    return this.translations[lang]?.[key] || this.translations['pt'][key] || key;
  }

  constructor(
    public state: StateService,
    private orderService: OrderService,
    private cartService: CartService,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (!this.state.isLoggedIn()) {
      this.router.navigate(['/login']);
      return;
    }
    setTimeout(() => {
      this.loadCart();
    }, 0);
  }

  loadCart(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.cartService.getCart().subscribe({
      next: (res) => {
        this.cartItems = res.items;
        this.total = res.total;
        this.loading = false;
        this.cdr.detectChanges();
        if (this.cartItems.length === 0) this.router.navigate(['/cart']);
      },
      error: () => {
        this.loading = false;
        this.cdr.detectChanges();
      }
    });
  }

  placeOrder(): void {
    this.placing = true;
    this.error = '';
    this.cdr.detectChanges();
    this.orderService.createOrder().subscribe({
      next: (res: any) => {
        this.placing = false;
        this.orderPlaced = true;
        this.orderId = res.order_id;
        this.state.setCartCount(0);
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.error = err.error?.error || this.t('error');
        this.placing = false;
        this.cdr.detectChanges();
      }
    });
  }

  onImgError(event: any): void {
    event.target.style.display = 'none';
  }
}