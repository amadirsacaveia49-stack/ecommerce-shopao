import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product';
import { OrderService } from '../../services/order';
import { StateService } from '../../services/state';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-layout">
      <aside class="admin-sidebar">
        <div class="sidebar-brand">
          <i class="fas fa-shield-alt"></i>
          <span>ShopAO Admin</span>
        </div>
        <nav class="sidebar-nav">
          <a [class.active]="tab==='dashboard'" (click)="setTab('dashboard')">
            <i class="fas fa-tachometer-alt"></i><span>Dashboard</span>
          </a>
          <a [class.active]="tab==='products'" (click)="setTab('products')">
            <i class="fas fa-box"></i><span>{{ t('products') }}</span>
          </a>
          <a [class.active]="tab==='orders'" (click)="setTab('orders')">
            <i class="fas fa-shopping-bag"></i>
            <span>{{ t('orders') }}</span>
            <span class="nav-badge" *ngIf="pendingOrders>0">{{ pendingOrders }}</span>
          </a>
          <a [class.active]="tab==='customers'" (click)="setTab('customers')">
            <i class="fas fa-users"></i>
            <span>{{ t('customers') }}</span>
            <span class="nav-badge nav-blue" *ngIf="customers.length>0">{{ customers.length }}</span>
          </a>
          <a [class.active]="tab==='categories'" (click)="setTab('categories')">
            <i class="fas fa-tags"></i><span>{{ t('categories') }}</span>
          </a>
        </nav>
        <div class="sidebar-footer">
          <div class="admin-info">
            <div class="admin-avatar">{{ state.user()?.name?.charAt(0)?.toUpperCase() }}</div>
            <div>
              <p class="admin-name">{{ state.user()?.name }}</p>
              <p class="admin-role">Administrator</p>
            </div>
          </div>
          <button class="logout-btn" (click)="logout()">
            <i class="fas fa-sign-out-alt"></i> {{ t('logout') }}
          </button>
        </div>
      </aside>

      <main class="admin-main">
        <div class="admin-topbar">
          <h2>
            <span *ngIf="tab==='dashboard'">Dashboard</span>
            <span *ngIf="tab==='products'">{{ t('products_mgmt') }}</span>
            <span *ngIf="tab==='orders'">{{ t('orders_mgmt') }}</span>
            <span *ngIf="tab==='customers'">{{ t('customers_mgmt') }}</span>
            <span *ngIf="tab==='categories'">{{ t('categories') }}</span>
          </h2>
          <div class="topbar-right">
            <div class="export-group" *ngIf="tab==='orders'">
              <button class="export-btn csv" (click)="exportCsv()">
                <i class="fas fa-file-csv"></i> {{ t('export_csv') }}
              </button>
              <button class="export-btn pdf" (click)="exportPdf()">
                <i class="fas fa-file-pdf"></i> {{ t('export_pdf') }}
              </button>
            </div>
            <span class="date-pill">{{ today | date:'dd/MM/yyyy' }}</span>
            <button class="lang-btn" (click)="toggleLang()">
              <i class="fas fa-globe"></i> {{ lang.toUpperCase() }}
            </button>
          </div>
        </div>

        <div class="tab-content">

          <!-- DASHBOARD -->
          <ng-container *ngIf="tab==='dashboard'">
            <div class="stats-grid">
              <div class="stat-card" style="--color:#3b82f6">
                <div class="stat-icon"><i class="fas fa-box"></i></div>
                <div class="stat-body"><p>{{ t('total_products') }}</p><h3>{{ products.length }}</h3></div>
              </div>
              <div class="stat-card" style="--color:#16a34a">
                <div class="stat-icon"><i class="fas fa-shopping-bag"></i></div>
                <div class="stat-body"><p>{{ t('total_orders') }}</p><h3>{{ orders.length }}</h3></div>
              </div>
              <div class="stat-card" style="--color:#d97706">
                <div class="stat-icon"><i class="fas fa-clock"></i></div>
                <div class="stat-body"><p>{{ t('pending') }}</p><h3>{{ pendingOrders }}</h3></div>
              </div>
              <div class="stat-card" style="--color:#7c3aed">
                <div class="stat-icon"><i class="fas fa-users"></i></div>
                <div class="stat-body"><p>{{ t('customers') }}</p><h3>{{ customers.length }}</h3></div>
              </div>
              <div class="stat-card" style="--color:#e63946">
                <div class="stat-icon"><i class="fas fa-exclamation-triangle"></i></div>
                <div class="stat-body"><p>{{ t('out_stock') }}</p><h3>{{ outOfStock }}</h3></div>
              </div>
              <div class="stat-card" style="--color:#0891b2">
                <div class="stat-icon"><i class="fas fa-dollar-sign"></i></div>
                <div class="stat-body"><p>{{ t('revenue') }}</p><h3>{{ totalRevenue | number:'1.0-0' }}</h3><small>AOA</small></div>
              </div>
            </div>

            <div class="section-card">
              <div class="section-header">
                <h3><i class="fas fa-clock"></i> {{ t('recent_orders') }}</h3>
                <button class="btn-sm" (click)="setTab('orders')">{{ t('view_all') }}</button>
              </div>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>ID</th><th>{{ t('customer') }}</th><th>Total</th><th>Status</th><th>{{ t('date') }}</th></tr></thead>
                  <tbody>
                    <tr *ngFor="let o of orders.slice(0,5)">
                      <td><strong>#{{ o.id }}</strong></td>
                      <td>{{ o.customer_name }}</td>
                      <td class="price-cell">{{ o.total | number:'1.0-0' }} AOA</td>
                      <td><span [class]="'status-badge status-'+o.status">{{ o.status }}</span></td>
                      <td>{{ o.created_at | date:'dd/MM/yyyy' }}</td>
                    </tr>
                    <tr *ngIf="orders.length===0"><td colspan="5" class="empty-row">{{ t('no_orders') }}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </ng-container>

          <!-- PRODUTOS -->
          <ng-container *ngIf="tab==='products'">
            <div class="section-card">
              <div class="section-header">
                <h3><i class="fas" [class.fa-plus]="!editingId" [class.fa-edit]="editingId"></i>
                  {{ editingId ? t('edit_product') : t('new_product') }}
                </h3>
                <button class="btn-sm danger" (click)="resetForm()" *ngIf="editingId">
                  <i class="fas fa-times"></i> {{ t('cancel') }}
                </button>
              </div>
              <div class="alert error" *ngIf="error"><i class="fas fa-exclamation-circle"></i> {{ error }}</div>
              <div class="alert success" *ngIf="success"><i class="fas fa-check-circle"></i> {{ success }}</div>
              <div class="form-grid">
                <div class="form-group"><label>{{ t('product_name') }}</label><input type="text" [(ngModel)]="form.name" [placeholder]="t('product_name')"/></div>
                <div class="form-group"><label>{{ t('category') }}</label>
                  <select [(ngModel)]="form.category_id">
                    <option value="">{{ t('select') }}</option>
                    <option *ngFor="let cat of categories" [value]="cat.id">{{ cat.name }}</option>
                  </select>
                </div>
                <div class="form-group"><label>{{ t('price') }}</label><input type="number" [(ngModel)]="form.price" placeholder="0" min="0"/></div>
                <div class="form-group"><label>{{ t('stock') }}</label><input type="number" [(ngModel)]="form.stock" placeholder="0" min="0"/></div>
                <div class="form-group full"><label>{{ t('description') }}</label><input type="text" [(ngModel)]="form.description" [placeholder]="t('description')"/></div>
                <div class="form-group full"><label>{{ t('image_url') }}</label><input type="text" [(ngModel)]="form.image_url" placeholder="https://..."/></div>
              </div>
              <div class="form-actions">
                <button class="btn-save" (click)="saveProduct()" [disabled]="saving">
                  <i class="fas fa-spinner fa-spin" *ngIf="saving"></i>
                  <i class="fas fa-save" *ngIf="!saving"></i>
                  {{ saving ? '' : t('save') }}
                </button>
              </div>
            </div>

            <div class="section-card">
              <div class="section-header">
                <h3>{{ t('products_list') }}</h3>
                <span class="count-badge">{{ products.length }}</span>
              </div>
              <div class="loading" *ngIf="loadingProducts"><i class="fas fa-spinner fa-spin"></i></div>
              <div class="table-wrap" *ngIf="!loadingProducts">
                <table>
                  <thead><tr><th>{{ t('product_name') }}</th><th>{{ t('category') }}</th><th>{{ t('price') }}</th><th>{{ t('stock') }}</th><th>{{ t('actions') }}</th></tr></thead>
                  <tbody>
                    <tr *ngFor="let p of products">
                      <td>
                        <div class="product-cell">
                          <div class="thumb"><img *ngIf="p.image_url" [src]="p.image_url" [alt]="p.name" (error)="onImgError($event)"/><i class="fas fa-image" *ngIf="!p.image_url"></i></div>
                          {{ p.name }}
                        </div>
                      </td>
                      <td><span class="cat-tag">{{ p.category_name }}</span></td>
                      <td class="price-cell">{{ p.price | number:'1.0-0' }} AOA</td>
                      <td><span [class]="p.stock>5?'stock-ok':p.stock>0?'stock-low':'stock-out'">{{ p.stock }}</span></td>
                      <td>
                        <div class="action-btns">
                          <button class="edit-btn" (click)="editProduct(p)"><i class="fas fa-edit"></i></button>
                          <button class="delete-btn" (click)="deleteProduct(p.id)"><i class="fas fa-trash"></i></button>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </ng-container>

          <!-- PEDIDOS -->
          <ng-container *ngIf="tab==='orders'">
            <div class="section-card">
              <div class="section-header">
                <h3>{{ t('all_orders') }}</h3>
                <span class="count-badge">{{ orders.length }}</span>
              </div>
              <div class="loading" *ngIf="loadingOrders"><i class="fas fa-spinner fa-spin"></i></div>
              <div class="table-wrap" *ngIf="!loadingOrders">
                <table>
                  <thead><tr><th>ID</th><th>{{ t('customer') }}</th><th>Total</th><th>Status</th><th>{{ t('date') }}</th><th>{{ t('update') }}</th></tr></thead>
                  <tbody>
                    <tr *ngFor="let o of orders">
                      <td><strong>#{{ o.id }}</strong></td>
                      <td>{{ o.customer_name }}</td>
                      <td class="price-cell">{{ o.total | number:'1.0-0' }} AOA</td>
                      <td><span [class]="'status-badge status-'+o.status">{{ o.status }}</span></td>
                      <td>{{ o.created_at | date:'dd/MM/yyyy HH:mm' }}</td>
                      <td>
                        <select class="status-select" (change)="updateStatus(o.id,$event)" [value]="o.status">
                          <option value="pending">{{ t('status_pending') }}</option>
                          <option value="processing">{{ t('status_processing') }}</option>
                          <option value="shipped">{{ t('status_shipped') }}</option>
                          <option value="delivered">{{ t('status_delivered') }}</option>
                          <option value="cancelled">{{ t('status_cancelled') }}</option>
                        </select>
                      </td>
                    </tr>
                    <tr *ngIf="orders.length===0"><td colspan="6" class="empty-row">{{ t('no_orders') }}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </ng-container>

          <!-- CLIENTES -->
          <ng-container *ngIf="tab==='customers'">
            <div class="section-card">
              <div class="section-header">
                <h3><i class="fas fa-users"></i> {{ t('all_customers') }}</h3>
                <span class="count-badge">{{ customers.length }}</span>
              </div>
              <div class="loading" *ngIf="loadingCustomers"><i class="fas fa-spinner fa-spin"></i></div>
              <div class="alert error" *ngIf="customerError"><i class="fas fa-exclamation-circle"></i> {{ customerError }}</div>
              <div class="table-wrap" *ngIf="!loadingCustomers">
                <table>
                  <thead>
                    <tr>
                      <th>ID</th><th>{{ t('name') }}</th><th>Email</th>
                      <th>{{ t('orders') }}</th><th>{{ t('total_spent') }}</th>
                      <th>{{ t('status') }}</th><th>{{ t('registered') }}</th><th>{{ t('actions') }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr *ngFor="let c of customers" [class.blocked-row]="c.status==='blocked'">
                      <td><strong>#{{ c.id }}</strong></td>
                      <td>
                        <div class="customer-cell">
                          <div class="customer-avatar">{{ c.name?.charAt(0)?.toUpperCase() }}</div>
                          {{ c.name }}
                        </div>
                      </td>
                      <td>{{ c.email }}</td>
                      <td><span class="orders-count">{{ c.total_orders }}</span></td>
                      <td class="price-cell">{{ c.total_spent | number:'1.0-0' }} AOA</td>
                      <td>
                        <span [class]="c.status==='active'?'status-badge status-delivered':'status-badge status-cancelled'">
                          {{ c.status==='active' ? t('active') : t('blocked') }}
                        </span>
                      </td>
                      <td>{{ c.created_at | date:'dd/MM/yyyy' }}</td>
                      <td>
                        <div class="action-btns">
                          <button [class]="c.status==='active'?'block-btn':'unblock-btn'" (click)="toggleCustomer(c)">
                            <i class="fas" [class.fa-ban]="c.status==='active'" [class.fa-check-circle]="c.status==='blocked'"></i>
                            {{ c.status==='active' ? t('block') : t('unblock') }}
                          </button>
                          <button class="delete-btn" (click)="deleteCustomer(c)"><i class="fas fa-trash"></i></button>
                        </div>
                      </td>
                    </tr>
                    <tr *ngIf="customers.length===0"><td colspan="8" class="empty-row">{{ t('no_customers') }}</td></tr>
                  </tbody>
                </table>
              </div>
            </div>
          </ng-container>

          <!-- CATEGORIAS -->
          <ng-container *ngIf="tab==='categories'">
            <div class="section-card">
              <div class="section-header"><h3><i class="fas fa-plus"></i> {{ t('new_category') }}</h3></div>
              <div class="alert success" *ngIf="catSuccess"><i class="fas fa-check-circle"></i> {{ catSuccess }}</div>
              <div class="form-inline">
                <input type="text" [(ngModel)]="newCategory" [placeholder]="t('category_name')" (keyup.enter)="createCategory()"/>
                <button class="btn-save" (click)="createCategory()"><i class="fas fa-plus"></i> {{ t('create') }}</button>
              </div>
            </div>
            <div class="section-card">
              <div class="section-header">
                <h3>{{ t('existing_categories') }}</h3>
                <span class="count-badge">{{ categories.length }}</span>
              </div>
              <div class="categories-grid">
                <div class="cat-item" *ngFor="let cat of categories">
                  <i class="fas fa-tag"></i><span>{{ cat.name }}</span>
                </div>
              </div>
            </div>
          </ng-container>

        </div>
      </main>
    </div>
  `,
  styles: [`
    .admin-layout { display:flex; min-height:100vh; background:#f0f2f5; font-family:'Poppins',sans-serif; }
    .admin-sidebar { width:250px; background:linear-gradient(180deg,#1a1a2e 0%,#0f3460 100%); color:white; display:flex; flex-direction:column; position:fixed; top:0; left:0; height:100vh; z-index:100; }
    .sidebar-brand { padding:24px 20px; font-size:17px; font-weight:700; display:flex; align-items:center; gap:10px; border-bottom:1px solid rgba(255,255,255,0.1); }
    .sidebar-brand i { color:#e63946; font-size:20px; }
    .sidebar-nav { flex:1; padding:12px 0; overflow-y:auto; }
    .sidebar-nav a { display:flex; align-items:center; gap:12px; padding:12px 20px; color:rgba(255,255,255,0.65); font-size:14px; font-weight:500; cursor:pointer; transition:all 0.2s; border-left:3px solid transparent; }
    .sidebar-nav a:hover { color:white; background:rgba(255,255,255,0.07); }
    .sidebar-nav a.active { color:white; background:rgba(255,255,255,0.12); border-left-color:#e63946; }
    .nav-badge { margin-left:auto; background:#e63946; color:white; border-radius:10px; padding:1px 7px; font-size:11px; font-weight:700; }
    .nav-blue { background:#3b82f6 !important; }
    .sidebar-footer { padding:16px 20px; border-top:1px solid rgba(255,255,255,0.1); }
    .admin-info { display:flex; align-items:center; gap:10px; margin-bottom:12px; }
    .admin-avatar { width:36px; height:36px; background:#e63946; border-radius:50%; display:flex; align-items:center; justify-content:center; font-weight:700; font-size:16px; flex-shrink:0; }
    .admin-name { font-size:13px; font-weight:600; color:white; }
    .admin-role { font-size:11px; color:rgba(255,255,255,0.5); }
    .logout-btn { width:100%; background:rgba(230,57,70,0.15); border:1px solid rgba(230,57,70,0.3); color:#e63946; padding:9px; border-radius:8px; font-size:13px; cursor:pointer; display:flex; align-items:center; justify-content:center; gap:8px; }
    .logout-btn:hover { background:rgba(230,57,70,0.25); }
    .admin-main { margin-left:250px; flex:1; display:flex; flex-direction:column; }
    .admin-topbar { background:white; padding:14px 24px; display:flex; align-items:center; justify-content:space-between; border-bottom:1px solid #e5e7eb; position:sticky; top:0; z-index:50; box-shadow:0 1px 4px rgba(0,0,0,0.06); }
    .admin-topbar h2 { font-size:19px; font-weight:700; color:#1a1a2e; }
    .topbar-right { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
    .export-group { display:flex; gap:8px; }
    .export-btn { color:white; border:none; padding:8px 14px; border-radius:8px; font-size:13px; cursor:pointer; display:flex; align-items:center; gap:6px; font-weight:500; }
    .export-btn.csv { background:#16a34a; }
    .export-btn.csv:hover { background:#15803d; }
    .export-btn.pdf { background:#dc2626; }
    .export-btn.pdf:hover { background:#b91c1c; }
    .date-pill { background:#f0f2f5; padding:6px 12px; border-radius:8px; font-size:12px; color:#666; }
    .lang-btn { background:#f0f2f5; border:none; padding:6px 12px; border-radius:8px; font-size:12px; cursor:pointer; display:flex; align-items:center; gap:6px; color:#374151; }
    .tab-content { padding:24px; }
    .stats-grid { display:grid; grid-template-columns:repeat(3,1fr); gap:16px; margin-bottom:24px; }
    .stat-card { background:white; border-radius:12px; padding:20px; display:flex; align-items:center; gap:16px; box-shadow:0 2px 8px rgba(0,0,0,0.06); border-left:4px solid var(--color); }
    .stat-icon { width:48px; height:48px; background:var(--color); border-radius:10px; display:flex; align-items:center; justify-content:center; font-size:20px; color:white; flex-shrink:0; }
    .stat-body p { font-size:12px; color:#6b7280; margin-bottom:4px; }
    .stat-body h3 { font-size:26px; font-weight:700; color:#1a1a2e; line-height:1; }
    .stat-body small { font-size:11px; color:#999; }
    .section-card { background:white; border-radius:12px; padding:24px; margin-bottom:20px; box-shadow:0 2px 8px rgba(0,0,0,0.06); }
    .section-header { display:flex; align-items:center; justify-content:space-between; margin-bottom:20px; flex-wrap:wrap; gap:8px; }
    .section-header h3 { font-size:16px; font-weight:700; color:#1a1a2e; display:flex; align-items:center; gap:8px; }
    .count-badge { background:#e63946; color:white; border-radius:20px; padding:2px 10px; font-size:12px; font-weight:700; }
    .btn-sm { background:#f0f2f5; border:none; padding:6px 14px; border-radius:8px; font-size:12px; cursor:pointer; color:#374151; font-weight:500; }
    .btn-sm.danger { background:#fee2e2; color:#dc2626; }
    .form-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:20px; }
    .form-group { display:flex; flex-direction:column; gap:6px; }
    .form-group.full { grid-column:1/-1; }
    .form-group label { font-size:13px; font-weight:600; color:#374151; }
    .form-group input,.form-group select { padding:10px 14px; border:1px solid #e5e7eb; border-radius:8px; font-size:14px; background:white; color:#1a1a2e; transition:border 0.2s; }
    .form-group input:focus,.form-group select:focus { outline:none; border-color:#e63946; }
    .form-actions { display:flex; gap:12px; }
    .form-inline { display:flex; gap:12px; }
    .form-inline input { flex:1; padding:10px 14px; border:1px solid #e5e7eb; border-radius:8px; font-size:14px; }
    .btn-save { background:#e63946; color:white; border:none; padding:10px 20px; border-radius:8px; font-size:14px; font-weight:600; cursor:pointer; display:flex; align-items:center; gap:8px; transition:background 0.2s; white-space:nowrap; }
    .btn-save:hover { background:#c1121f; }
    .btn-save:disabled { opacity:0.6; cursor:not-allowed; }
    .alert { padding:12px 16px; border-radius:8px; margin-bottom:16px; font-size:13px; display:flex; align-items:center; gap:8px; }
    .alert.error { background:#fee2e2; color:#dc2626; }
    .alert.success { background:#dcfce7; color:#16a34a; }
    .table-wrap { overflow-x:auto; }
    table { width:100%; border-collapse:collapse; }
    th,td { text-align:left; padding:12px 16px; border-bottom:1px solid #f0f2f5; font-size:14px; white-space:nowrap; }
    th { font-size:11px; font-weight:700; color:#6b7280; text-transform:uppercase; letter-spacing:0.5px; background:#f9fafb; }
    .empty-row { text-align:center; color:#999; padding:40px; }
    .product-cell { display:flex; align-items:center; gap:10px; white-space:normal; }
    .thumb { width:38px; height:38px; border-radius:6px; background:#f0f2f5; display:flex; align-items:center; justify-content:center; overflow:hidden; color:#ccc; flex-shrink:0; }
    .thumb img { width:100%; height:100%; object-fit:cover; }
    .cat-tag { background:#f0f2f5; padding:3px 10px; border-radius:10px; font-size:12px; color:#555; }
    .price-cell { font-weight:600; color:#e63946; }
    .stock-ok { color:#16a34a; font-weight:700; }
    .stock-low { color:#d97706; font-weight:700; }
    .stock-out { color:#dc2626; font-weight:700; }
    .action-btns { display:flex; gap:8px; align-items:center; flex-wrap:wrap; }
    .edit-btn { background:#dbeafe; color:#2563eb; border:none; padding:6px 12px; border-radius:6px; font-size:13px; cursor:pointer; display:flex; align-items:center; gap:4px; }
    .delete-btn { background:#fee2e2; color:#dc2626; border:none; padding:6px 10px; border-radius:6px; font-size:13px; cursor:pointer; }
    .block-btn { background:#fef3c7; color:#d97706; border:none; padding:6px 12px; border-radius:6px; font-size:13px; cursor:pointer; display:flex; align-items:center; gap:4px; white-space:nowrap; }
    .unblock-btn { background:#dcfce7; color:#16a34a; border:none; padding:6px 12px; border-radius:6px; font-size:13px; cursor:pointer; display:flex; align-items:center; gap:4px; white-space:nowrap; }
    .status-badge { padding:4px 10px; border-radius:12px; font-size:12px; font-weight:600; }
    .status-pending { background:#fef3c7; color:#d97706; }
    .status-processing { background:#dbeafe; color:#2563eb; }
    .status-shipped { background:#ede9fe; color:#7c3aed; }
    .status-delivered { background:#dcfce7; color:#16a34a; }
    .status-cancelled { background:#fee2e2; color:#dc2626; }
    .status-select { padding:6px 10px; font-size:13px; border:1px solid #e5e7eb; border-radius:6px; background:white; }
    .loading { text-align:center; padding:40px; color:#e63946; font-size:28px; }
    .customer-cell { display:flex; align-items:center; gap:10px; }
    .customer-avatar { width:32px; height:32px; background:#e63946; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:13px; font-weight:700; color:white; flex-shrink:0; }
    .orders-count { background:#dbeafe; color:#2563eb; padding:2px 10px; border-radius:10px; font-size:12px; font-weight:600; }
    .blocked-row { background:#fff5f5; opacity:0.8; }
    .categories-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(180px,1fr)); gap:10px; }
    .cat-item { background:#f9fafb; border:1px solid #e5e7eb; border-radius:8px; padding:12px 16px; display:flex; align-items:center; gap:8px; font-size:14px; font-weight:500; color:#374151; }
    .cat-item i { color:#e63946; }
    @media(max-width:768px) { .admin-sidebar{display:none;} .admin-main{margin-left:0;} .stats-grid{grid-template-columns:repeat(2,1fr);} .form-grid{grid-column:1fr;} }
  `]
})
export class AdminDashboardComponent implements OnInit {
  tab = 'dashboard';
  products: any[] = [];
  orders: any[] = [];
  categories: any[] = [];
  customers: any[] = [];
  loadingProducts = false;
  loadingOrders = false;
  loadingCustomers = false;
  saving = false;
  editingId: number | null = null;
  error = '';
  success = '';
  catSuccess = '';
  customerError = '';
  newCategory = '';
  lang = 'pt';
  today = new Date();
  form = { name:'', category_id:'', price:0, stock:0, description:'', image_url:'' };

  get pendingOrders(): number { return this.orders.filter(o => o.status==='pending').length; }
  get outOfStock(): number { return this.products.filter(p => p.stock===0).length; }
  get totalRevenue(): number { return this.orders.filter(o => o.status==='delivered').reduce((s,o) => s+parseFloat(o.total),0); }

  private get authHeaders(): HttpHeaders {
    return new HttpHeaders({ 'Authorization': `Bearer ${this.state.getToken()}` });
  }

  private translations: any = {
    pt: {
      products: 'Produtos', orders: 'Pedidos', customers: 'Clientes', categories: 'Categorias',
      logout: 'Sair', products_mgmt: 'Gestão de Produtos', orders_mgmt: 'Gestão de Pedidos',
      customers_mgmt: 'Gestão de Clientes', total_products: 'Total de Produtos',
      total_orders: 'Total de Pedidos', pending: 'Pendentes', out_stock: 'Sem Stock',
      revenue: 'Receita', recent_orders: 'Pedidos Recentes', view_all: 'Ver todos',
      customer: 'Cliente', date: 'Data', no_orders: 'Sem pedidos ainda',
      new_product: 'Novo Produto', edit_product: 'Editar Produto', product_name: 'Nome do produto',
      category: 'Categoria', select: 'Seleccionar', price: 'Preço (AOA)',
      stock: 'Stock', description: 'Descrição', image_url: 'URL da Imagem',
      save: 'Guardar', cancel: 'Cancelar', products_list: 'Lista de Produtos',
      all_orders: 'Todos os Pedidos', all_customers: 'Todos os Clientes',
      name: 'Nome', total_spent: 'Total Gasto', status: 'Estado',
      registered: 'Registo', actions: 'Acções', active: 'Activo', blocked: 'Bloqueado',
      block: 'Bloquear', unblock: 'Desbloquear', no_customers: 'Sem clientes registados',
      new_category: 'Nova Categoria', category_name: 'Nome da categoria',
      create: 'Criar', existing_categories: 'Categorias Existentes',
      export_csv: 'Exportar CSV', export_pdf: 'Exportar PDF',
      fill_required: 'Preenche os campos obrigatórios',
      product_saved: 'Produto guardado com sucesso!',
      category_created: 'Categoria criada!', are_you_sure: 'Tens a certeza?',
      update: 'Actualizar', orders_word: 'Pedidos',
      status_pending: 'Pendente', status_processing: 'Em processamento',
      status_shipped: 'Enviado', status_delivered: 'Entregue', status_cancelled: 'Cancelado',
    },
    en: {
      products: 'Products', orders: 'Orders', customers: 'Customers', categories: 'Categories',
      logout: 'Logout', products_mgmt: 'Product Management', orders_mgmt: 'Order Management',
      customers_mgmt: 'Customer Management', total_products: 'Total Products',
      total_orders: 'Total Orders', pending: 'Pending', out_stock: 'Out of Stock',
      revenue: 'Revenue', recent_orders: 'Recent Orders', view_all: 'View all',
      customer: 'Customer', date: 'Date', no_orders: 'No orders yet',
      new_product: 'New Product', edit_product: 'Edit Product', product_name: 'Product name',
      category: 'Category', select: 'Select', price: 'Price (AOA)',
      stock: 'Stock', description: 'Description', image_url: 'Image URL',
      save: 'Save', cancel: 'Cancel', products_list: 'Products List',
      all_orders: 'All Orders', all_customers: 'All Customers',
      name: 'Name', total_spent: 'Total Spent', status: 'Status',
      registered: 'Registered', actions: 'Actions', active: 'Active', blocked: 'Blocked',
      block: 'Block', unblock: 'Unblock', no_customers: 'No customers yet',
      new_category: 'New Category', category_name: 'Category name',
      create: 'Create', existing_categories: 'Existing Categories',
      export_csv: 'Export CSV', export_pdf: 'Export PDF',
      fill_required: 'Fill required fields',
      product_saved: 'Product saved successfully!',
      category_created: 'Category created!', are_you_sure: 'Are you sure?',
      update: 'Update', orders_word: 'Orders',
      status_pending: 'Pending', status_processing: 'Processing',
      status_shipped: 'Shipped', status_delivered: 'Delivered', status_cancelled: 'Cancelled',
    }
  };

  t(key: string): string {
    return this.translations[this.lang]?.[key] || this.translations['pt'][key] || key;
  }

  constructor(
    public state: StateService,
    private productService: ProductService,
    private orderService: OrderService,
    private http: HttpClient,
    private router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (!this.state.isAdmin()) { this.router.navigate(['/admin']); return; }
    this.lang = this.state.lang();
    this.loadAll();
  }

  loadAll(): void {
    this.loadProducts();
    this.loadCategories();
    this.loadOrders();
    this.loadCustomers();
  }

  setTab(t: string): void { this.tab = t; this.cdr.detectChanges(); }
  toggleLang(): void { this.lang = this.lang==='pt'?'en':'pt'; this.state.toggleLang(); this.cdr.detectChanges(); }

  loadProducts(): void {
    this.loadingProducts = true;
    this.productService.getProducts().subscribe({
      next: (res) => { this.products=res; this.loadingProducts=false; this.cdr.detectChanges(); },
      error: () => { this.loadingProducts=false; this.cdr.detectChanges(); }
    });
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (res) => { this.categories=res; this.cdr.detectChanges(); }
    });
  }

  loadOrders(): void {
    this.loadingOrders = true;
    this.orderService.getOrders().subscribe({
      next: (res) => { this.orders=res; this.loadingOrders=false; this.cdr.detectChanges(); },
      error: () => { this.loadingOrders=false; this.cdr.detectChanges(); }
    });
  }

  loadCustomers(): void {
    this.loadingCustomers = true;
    this.customerError = '';
    this.http.get<any[]>('http://localhost/ecommerce-backend/api/users.php', { headers: this.authHeaders }).subscribe({
      next: (res) => {
        this.customers = res.filter((u:any) => u.role!=='admin');
        this.loadingCustomers = false;
        this.cdr.detectChanges();
      },
      error: () => {
        this.customerError = this.t('no_customers');
        this.loadingCustomers = false;
        this.cdr.detectChanges();
      }
    });
  }

  toggleCustomer(customer: any): void {
    const msg = customer.status==='active'
      ? `${this.t('block')} ${customer.name}?`
      : `${this.t('unblock')} ${customer.name}?`;
    if (!confirm(msg)) return;
    this.http.put(`http://localhost/ecommerce-backend/api/users.php?id=${customer.id}`, {}, { headers: this.authHeaders }).subscribe({
      next: (res:any) => { customer.status=res.status; this.cdr.detectChanges(); },
      error: (err:any) => { alert(err.error?.error||'Erro'); }
    });
  }

  deleteCustomer(customer: any): void {
    if (!confirm(`${this.t('are_you_sure')} ${customer.name}?`)) return;
    this.http.delete(`http://localhost/ecommerce-backend/api/users.php?id=${customer.id}`, { headers: this.authHeaders }).subscribe({
      next: () => { this.loadCustomers(); },
      error: (err:any) => { alert(err.error?.error||'Erro'); }
    });
  }

  saveProduct(): void {
    this.error=''; this.success='';
    if (!this.form.name||!this.form.category_id||!this.form.price) {
      this.error=this.t('fill_required');
      this.cdr.detectChanges(); return;
    }
    this.saving=true;
    const action = this.editingId
      ? this.productService.updateProduct(this.editingId,this.form)
      : this.productService.createProduct(this.form);
    action.subscribe({
      next: () => {
        this.success=this.t('product_saved');
        this.saving=false; this.resetForm(); this.loadProducts(); this.cdr.detectChanges();
        setTimeout(()=>{ this.success=''; this.cdr.detectChanges(); },3000);
      },
      error: (err:any) => { this.error=err.error?.error||'Erro'; this.saving=false; this.cdr.detectChanges(); }
    });
  }

  editProduct(p: any): void {
    this.editingId=p.id;
    this.form={name:p.name,category_id:p.category_id,price:p.price,stock:p.stock,description:p.description||'',image_url:p.image_url||''};
    this.setTab('products');
    window.scrollTo({top:0,behavior:'smooth'});
  }

  deleteProduct(id: number): void {
    if (!confirm(this.t('are_you_sure'))) return;
    this.productService.deleteProduct(id).subscribe({
      next: () => this.loadProducts(),
      error: (err:any) => { this.error=err.error?.error||'Erro'; this.cdr.detectChanges(); }
    });
  }

  resetForm(): void {
    this.editingId=null;
    this.form={name:'',category_id:'',price:0,stock:0,description:'',image_url:''};
    this.cdr.detectChanges();
  }

  updateStatus(orderId: number, event: any): void {
    this.orderService.updateStatus(orderId,event.target.value).subscribe({
      next: () => this.loadOrders()
    });
  }

  createCategory(): void {
    if (!this.newCategory.trim()) return;
    this.http.post('http://localhost/ecommerce-backend/api/categories.php',{name:this.newCategory},{headers:this.authHeaders}).subscribe({
      next: () => {
        this.catSuccess=this.t('category_created');
        this.newCategory=''; this.loadCategories(); this.cdr.detectChanges();
        setTimeout(()=>{ this.catSuccess=''; this.cdr.detectChanges(); },3000);
      }
    });
  }

  exportCsv(): void {
    const token = this.state.getToken();
    window.open(`http://localhost/ecommerce-backend/api/orders.php?export=csv&token=${token}`, '_blank');
  }

  exportPdf(): void {
    const token = this.state.getToken();
    window.open(`http://localhost/ecommerce-backend/api/orders.php?export=pdf&token=${token}`, '_blank');
  }

  logout(): void { this.state.logout(); this.router.navigate(['/admin']); }
  onImgError(event: any): void { event.target.style.display='none'; }
}