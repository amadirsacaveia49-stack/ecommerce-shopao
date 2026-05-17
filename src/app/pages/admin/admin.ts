import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product';
import { OrderService } from '../../services/order';
import { StateService } from '../../services/state';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-page container">
      <div class="admin-header">
        <div>
          <h1><i class="fas fa-cog"></i> {{ state.lang() === 'pt' ? 'Painel Admin' : 'Admin Panel' }}</h1>
          <p>{{ state.lang() === 'pt' ? 'Gestão da loja ShopAO' : 'ShopAO store management' }}</p>
        </div>
        <button class="btn-primary export-btn" (click)="exportCsv()">
          <i class="fas fa-download"></i>
          {{ state.lang() === 'pt' ? 'Exportar CSV' : 'Export CSV' }}
        </button>
      </div>

      <!-- Stats -->
      <div class="stats-grid">
        <div class="stat-card card">
          <i class="fas fa-box"></i>
          <div>
            <p>{{ state.lang() === 'pt' ? 'Total produtos' : 'Total products' }}</p>
            <h3>{{ products.length }}</h3>
          </div>
        </div>
        <div class="stat-card card">
          <i class="fas fa-list"></i>
          <div>
            <p>{{ state.lang() === 'pt' ? 'Total pedidos' : 'Total orders' }}</p>
            <h3>{{ orders.length }}</h3>
          </div>
        </div>
        <div class="stat-card card">
          <i class="fas fa-tags"></i>
          <div>
            <p>{{ state.lang() === 'pt' ? 'Categorias' : 'Categories' }}</p>
            <h3>{{ categories.length }}</h3>
          </div>
        </div>
        <div class="stat-card card">
          <i class="fas fa-exclamation-triangle"></i>
          <div>
            <p>{{ state.lang() === 'pt' ? 'Sem stock' : 'Out of stock' }}</p>
            <h3>{{ outOfStock }}</h3>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="tabs">
        <button [class.active]="tab === 'products'" (click)="tab = 'products'">
          <i class="fas fa-box"></i> {{ state.lang() === 'pt' ? 'Produtos' : 'Products' }}
        </button>
        <button [class.active]="tab === 'orders'" (click)="tab = 'orders'; loadOrders()">
          <i class="fas fa-list"></i> {{ state.lang() === 'pt' ? 'Pedidos' : 'Orders' }}
        </button>
      </div>

      <!-- TAB PRODUTOS -->
      <div *ngIf="tab === 'products'">
        <div class="form-card card">
          <h2>
            <i class="fas" [class.fa-plus]="!editingId" [class.fa-edit]="editingId"></i>
            {{ editingId
              ? (state.lang() === 'pt' ? 'Editar produto' : 'Edit product')
              : (state.lang() === 'pt' ? 'Novo produto' : 'New product') }}
          </h2>

          <div class="alert error" *ngIf="error"><i class="fas fa-exclamation-circle"></i> {{ error }}</div>
          <div class="alert success" *ngIf="success"><i class="fas fa-check-circle"></i> {{ success }}</div>

          <div class="form-grid">
            <div class="form-group">
              <label>{{ state.lang() === 'pt' ? 'Nome do produto *' : 'Product name *' }}</label>
              <input type="text" [(ngModel)]="form.name"
                [placeholder]="state.lang() === 'pt' ? 'Nome do produto' : 'Product name'"/>
            </div>
            <div class="form-group">
              <label>{{ state.lang() === 'pt' ? 'Categoria *' : 'Category *' }}</label>
              <select [(ngModel)]="form.category_id">
                <option value="">{{ state.lang() === 'pt' ? 'Seleccionar categoria' : 'Select category' }}</option>
                <option *ngFor="let cat of categories" [value]="cat.id">{{ cat.name }}</option>
              </select>
            </div>
            <div class="form-group">
              <label>{{ state.lang() === 'pt' ? 'Preço (AOA) *' : 'Price (AOA) *' }}</label>
              <input type="number" [(ngModel)]="form.price" placeholder="0.00" min="0"/>
            </div>
            <div class="form-group">
              <label>Stock *</label>
              <input type="number" [(ngModel)]="form.stock" placeholder="0" min="0"/>
            </div>
            <div class="form-group full-width">
              <label>{{ state.lang() === 'pt' ? 'Descrição' : 'Description' }}</label>
              <input type="text" [(ngModel)]="form.description"
                [placeholder]="state.lang() === 'pt' ? 'Descrição do produto' : 'Product description'"/>
            </div>
            <div class="form-group full-width">
              <label>{{ state.lang() === 'pt' ? 'URL da imagem' : 'Image URL' }}</label>
              <input type="text" [(ngModel)]="form.image_url" placeholder="https://..."/>
            </div>
          </div>

          <div class="form-actions">
            <button class="btn-primary" (click)="saveProduct()" [disabled]="saving">
              <i class="fas fa-spinner fa-spin" *ngIf="saving"></i>
              <i class="fas fa-save" *ngIf="!saving"></i>
              {{ saving ? '' : (state.lang() === 'pt' ? 'Guardar produto' : 'Save product') }}
            </button>
            <button class="btn-outline" (click)="resetForm()" *ngIf="editingId">
              <i class="fas fa-times"></i>
              {{ state.lang() === 'pt' ? 'Cancelar' : 'Cancel' }}
            </button>
          </div>
        </div>

        <div class="table-card card">
          <div class="table-header">
            <h2>{{ state.lang() === 'pt' ? 'Produtos existentes' : 'Existing products' }}</h2>
            <span class="count-badge">{{ products.length }}</span>
          </div>
          <div class="loading" *ngIf="loadingProducts">
            <i class="fas fa-spinner fa-spin"></i>
          </div>
          <div class="table-wrap" *ngIf="!loadingProducts">
            <table>
              <thead>
                <tr>
                  <th>{{ state.lang() === 'pt' ? 'Produto' : 'Product' }}</th>
                  <th>{{ state.lang() === 'pt' ? 'Categoria' : 'Category' }}</th>
                  <th>{{ state.lang() === 'pt' ? 'Preço' : 'Price' }}</th>
                  <th>Stock</th>
                  <th>{{ state.lang() === 'pt' ? 'Acções' : 'Actions' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let p of products">
                  <td>
                    <div class="product-cell">
                      <div class="product-thumb">
                        <i class="fas fa-image" *ngIf="!p.image_url"></i>
                        <img *ngIf="p.image_url" [src]="p.image_url" [alt]="p.name" (error)="onImgError($event)"/>
                      </div>
                      <span>{{ p.name }}</span>
                    </div>
                  </td>
                  <td><span class="cat-tag">{{ p.category_name }}</span></td>
                  <td class="price-cell">{{ p.price | number:'1.2-2' }} AOA</td>
                  <td>
                    <span [class]="p.stock > 5 ? 'stock-ok' : p.stock > 0 ? 'stock-low' : 'stock-out'">
                      {{ p.stock }}
                    </span>
                  </td>
                  <td>
                    <div class="action-btns">
                      <button class="edit-btn" (click)="editProduct(p)" title="Editar">
                        <i class="fas fa-edit"></i>
                      </button>
                      <button class="delete-btn" (click)="deleteProduct(p.id)" title="Apagar">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- TAB PEDIDOS -->
      <div *ngIf="tab === 'orders'">
        <div class="table-card card">
          <div class="table-header">
            <h2>{{ state.lang() === 'pt' ? 'Todos os pedidos' : 'All orders' }}</h2>
            <span class="count-badge">{{ orders.length }}</span>
          </div>
          <div class="loading" *ngIf="loadingOrders">
            <i class="fas fa-spinner fa-spin"></i>
          </div>
          <div class="table-wrap" *ngIf="!loadingOrders">
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>{{ state.lang() === 'pt' ? 'Cliente' : 'Customer' }}</th>
                  <th>Total</th>
                  <th>Status</th>
                  <th>{{ state.lang() === 'pt' ? 'Data' : 'Date' }}</th>
                  <th>{{ state.lang() === 'pt' ? 'Actualizar' : 'Update' }}</th>
                </tr>
              </thead>
              <tbody>
                <tr *ngFor="let order of orders">
                  <td><strong>#{{ order.id }}</strong></td>
                  <td>{{ order.customer_name }}</td>
                  <td class="price-cell">{{ order.total | number:'1.2-2' }} AOA</td>
                  <td><span [class]="'status-badge status-' + order.status">{{ order.status }}</span></td>
                  <td>{{ order.created_at | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td>
                    <select class="status-select" (change)="updateStatus(order.id, $event)" [value]="order.status">
                      <option value="pending">Pending</option>
                      <option value="processing">Processing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-page { padding: 32px 20px; }
    .admin-header { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 24px; }
    .admin-header h1 { font-size: 28px; font-weight: 700; display: flex; align-items: center; gap: 10px; margin-bottom: 4px; }
    .admin-header p { color: var(--text-muted); font-size: 14px; }
    .export-btn { display: flex; align-items: center; gap: 8px; }
    .stats-grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-bottom: 24px; }
    .stat-card { padding: 20px; display: flex; align-items: center; gap: 16px; }
    .stat-card > i { font-size: 28px; color: var(--primary); }
    .stat-card p { font-size: 12px; color: var(--text-muted); margin-bottom: 4px; }
    .stat-card h3 { font-size: 28px; font-weight: 700; }
    .tabs { display: flex; gap: 8px; margin-bottom: 24px; }
    .tabs button { background: var(--bg-card); border: 1px solid var(--border); color: var(--text-muted); padding: 10px 24px; border-radius: 8px; font-size: 14px; font-weight: 500; display: flex; align-items: center; gap: 8px; transition: all 0.2s; cursor: pointer; }
    .tabs button.active { background: var(--primary); border-color: var(--primary); color: white; }
    .form-card, .table-card { padding: 24px; margin-bottom: 24px; }
    .form-card h2, .table-card h2 { font-size: 18px; font-weight: 700; display: flex; align-items: center; gap: 8px; }
    .table-header { display: flex; align-items: center; gap: 12px; margin-bottom: 20px; }
    .count-badge { background: var(--primary); color: white; border-radius: 20px; padding: 2px 10px; font-size: 12px; font-weight: 600; }
    .form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin: 20px 0; }
    .form-group { display: flex; flex-direction: column; gap: 6px; }
    .form-group label { font-size: 13px; font-weight: 600; color: var(--text); }
    .full-width { grid-column: 1 / -1; }
    .form-actions { display: flex; gap: 12px; }
    .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 16px; font-size: 13px; display: flex; align-items: center; gap: 8px; }
    .alert.error { background: #fee2e2; color: #dc2626; }
    .alert.success { background: #dcfce7; color: #16a34a; }
    .table-wrap { overflow-x: auto; }
    table { width: 100%; border-collapse: collapse; }
    th, td { text-align: left; padding: 12px 16px; border-bottom: 1px solid var(--border); font-size: 14px; white-space: nowrap; }
    th { font-weight: 600; color: var(--text-muted); font-size: 12px; text-transform: uppercase; letter-spacing: 0.5px; background: var(--bg); }
    .product-cell { display: flex; align-items: center; gap: 10px; }
    .product-thumb { width: 40px; height: 40px; border-radius: 6px; background: var(--bg); display: flex; align-items: center; justify-content: center; overflow: hidden; color: var(--border); flex-shrink: 0; }
    .product-thumb img { width: 100%; height: 100%; object-fit: cover; }
    .cat-tag { background: var(--bg); border: 1px solid var(--border); padding: 2px 8px; border-radius: 12px; font-size: 12px; }
    .price-cell { font-weight: 600; color: var(--primary); }
    .stock-ok { color: #16a34a; font-weight: 700; }
    .stock-low { color: #d97706; font-weight: 700; }
    .stock-out { color: #dc2626; font-weight: 700; }
    .action-btns { display: flex; gap: 8px; }
    .edit-btn, .delete-btn { border: none; padding: 6px 10px; border-radius: 6px; font-size: 13px; cursor: pointer; transition: opacity 0.2s; }
    .edit-btn { background: #dbeafe; color: #2563eb; }
    .delete-btn { background: #fee2e2; color: #dc2626; }
    .edit-btn:hover, .delete-btn:hover { opacity: 0.8; }
    .status-badge { padding: 4px 10px; border-radius: 12px; font-size: 12px; font-weight: 600; }
    .status-pending { background: #fef3c7; color: #d97706; }
    .status-processing { background: #dbeafe; color: #2563eb; }
    .status-shipped { background: #ede9fe; color: #7c3aed; }
    .status-delivered { background: #dcfce7; color: #16a34a; }
    .status-cancelled { background: #fee2e2; color: #dc2626; }
    .status-select { padding: 6px 10px; font-size: 13px; width: auto; border-radius: 6px; }
    .loading { text-align: center; padding: 40px; color: var(--primary); font-size: 24px; }
    @media (max-width: 768px) { .stats-grid { grid-template-columns: repeat(2, 1fr); } .form-grid { grid-template-columns: 1fr; } }
  `]
})
export class AdminComponent implements OnInit {
  tab = 'products';
  products: any[] = [];
  orders: any[] = [];
  categories: any[] = [];
  loadingProducts = false;
  loadingOrders = false;
  saving = false;
  editingId: number | null = null;
  error = '';
  success = '';

  form = { name: '', category_id: '', price: 0, stock: 0, description: '', image_url: '' };

  get outOfStock(): number {
    return this.products.filter(p => p.stock === 0).length;
  }

  constructor(
    public state: StateService,
    private productService: ProductService,
    private orderService: OrderService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.state.isAdmin()) {
      this.router.navigate(['/catalog']);
      return;
    }
    this.loadProducts();
    this.loadCategories();
    this.loadOrders();
  }

  loadProducts(): void {
    this.loadingProducts = true;
    this.productService.getProducts().subscribe({
      next: (res) => { this.products = res; this.loadingProducts = false; },
      error: () => { this.loadingProducts = false; }
    });
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (res) => { this.categories = res; },
      error: () => {}
    });
  }

  loadOrders(): void {
    this.loadingOrders = true;
    this.orderService.getOrders().subscribe({
      next: (res) => { this.orders = res; this.loadingOrders = false; },
      error: () => { this.loadingOrders = false; }
    });
  }

  saveProduct(): void {
    this.error = '';
    this.success = '';
    const lang = this.state.lang();

    if (!this.form.name || !this.form.category_id || !this.form.price) {
      this.error = lang === 'pt' ? 'Preenche os campos obrigatórios (*)' : 'Fill required fields (*)';
      return;
    }

    this.saving = true;
    const action = this.editingId
      ? this.productService.updateProduct(this.editingId, this.form)
      : this.productService.createProduct(this.form);

    action.subscribe({
      next: () => {
        this.success = lang === 'pt' ? 'Produto guardado com sucesso!' : 'Product saved successfully!';
        this.saving = false;
        this.resetForm();
        this.loadProducts();
        setTimeout(() => this.success = '', 3000);
      },
      error: (err) => {
        this.error = err.error?.error || 'Erro ao guardar';
        this.saving = false;
      }
    });
  }

  editProduct(p: any): void {
    this.editingId = p.id;
    this.form = {
      name: p.name,
      category_id: p.category_id,
      price: p.price,
      stock: p.stock,
      description: p.description || '',
      image_url: p.image_url || ''
    };
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  deleteProduct(id: number): void {
    const msg = this.state.lang() === 'pt' ? 'Tens a certeza que queres apagar este produto?' : 'Are you sure you want to delete this product?';
    if (!confirm(msg)) return;
    this.productService.deleteProduct(id).subscribe({
      next: () => this.loadProducts(),
      error: (err) => { this.error = err.error?.error || 'Erro ao apagar'; }
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = { name: '', category_id: '', price: 0, stock: 0, description: '', image_url: '' };
  }

  updateStatus(orderId: number, event: any): void {
    this.orderService.updateStatus(orderId, event.target.value).subscribe({
      next: () => this.loadOrders()
    });
  }

  exportCsv(): void {
    this.orderService.exportCsv();
  }

  onImgError(event: any): void {
    event.target.style.display = 'none';
  }
}