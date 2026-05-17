import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';
import { StateService } from '../../services/state';
import { Subject } from 'rxjs';
import { debounceTime, distinctUntilChanged } from 'rxjs/operators';

@Component({
  selector: 'app-catalog',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="catalog-page">
      <div class="hero-banner">
        <div class="hero-content">
          <h1>{{ t('welcome') }}</h1>
          <p>{{ t('subtitle') }}</p>
        </div>
      </div>

      <div class="filters-bar container">
        <div class="search-box">
          <i class="fas fa-search"></i>
          <input type="text" [(ngModel)]="search"
            [placeholder]="t('search')"
            (ngModelChange)="onSearchChange($event)"/>
          <button class="clear-search" *ngIf="search" (click)="clearSearch()">
            <i class="fas fa-times"></i>
          </button>
        </div>
        <div class="results-count" *ngIf="!loading">
          {{ sortedProducts.length }} {{ t('products_found') }}
        </div>
      </div>

      <div class="catalog-layout container">
        <aside class="sidebar">
          <div class="sidebar-card">
            <h3><i class="fas fa-tags"></i> {{ t('categories') }}</h3>
            <ul class="category-list">
              <li [class.active]="!selectedCategory" (click)="filterCategory(null)">
                <i class="fas fa-th-large"></i>
                {{ t('all_products') }}
                <span class="cat-count">{{ totalProducts }}</span>
              </li>
              <li *ngFor="let cat of categories"
                [class.active]="selectedCategory === cat.id"
                (click)="filterCategory(cat.id)">
                <i class="fas fa-chevron-right"></i>
                {{ tCat(cat.name) }}
                <span class="cat-count">{{ cat.count }}</span>
              </li>
            </ul>
          </div>

          <div class="sidebar-card">
            <h3><i class="fas fa-sort"></i> {{ t('sort_by') }}</h3>
            <ul class="sort-list">
              <li [class.active]="sortBy==='default'" (click)="setSort('default')">{{ t('relevance') }}</li>
              <li [class.active]="sortBy==='price_asc'" (click)="setSort('price_asc')">{{ t('price_low') }}</li>
              <li [class.active]="sortBy==='price_desc'" (click)="setSort('price_desc')">{{ t('price_high') }}</li>
              <li [class.active]="sortBy==='name'" (click)="setSort('name')">{{ t('name_az') }}</li>
            </ul>
          </div>
        </aside>

        <main class="products-area">
          <div class="loading-overlay" *ngIf="loading">
            <div class="spinner">
              <i class="fas fa-spinner fa-spin"></i>
              <p>{{ t('loading') }}</p>
            </div>
          </div>

          <div class="products-grid" *ngIf="!loading">
            <div class="product-card" *ngFor="let product of sortedProducts">
              <div class="product-image">
                <img [src]="product.image_url || 'https://picsum.photos/id/'+(product.id%100)+'/400/400'"
                  [alt]="product.name"
                  (error)="onImgError($event, product)"
                  loading="lazy"/>
                <div class="product-badges">
                  <span class="badge-out" *ngIf="product.stock === 0">{{ t('out_of_stock') }}</span>
                  <span class="badge-low" *ngIf="product.stock > 0 && product.stock <= 5">{{ t('last_units') }}</span>
                </div>
                <div class="product-overlay">
                  <button class="quick-add"
                    (click)="addToCart(product)"
                    [disabled]="product.stock === 0 || !state.isLoggedIn() || addingId === product.id">
                    <i class="fas fa-spinner fa-spin" *ngIf="addingId === product.id"></i>
                    <i class="fas fa-cart-plus" *ngIf="addingId !== product.id"></i>
                    {{ t('add_to_cart') }}
                  </button>
                </div>
              </div>
              <div class="product-info">
                <span class="category-tag">{{ tCat(product.category_name) }}</span>
                <h3 class="product-name">{{ product.name }}</h3>
                <p class="product-desc">{{ product.description }}</p>
                <div class="product-footer">
                  <span class="price">{{ product.price | number:'1.0-0' }} AOA</span>
                  <button class="add-btn"
                    (click)="addToCart(product)"
                    [disabled]="product.stock === 0 || !state.isLoggedIn() || addingId === product.id">
                    <i class="fas fa-spinner fa-spin" *ngIf="addingId === product.id"></i>
                    <i class="fas fa-cart-plus" *ngIf="addingId !== product.id"></i>
                  </button>
                </div>
                <p class="login-hint" *ngIf="!state.isLoggedIn()">
                  <a (click)="router.navigate(['/login'])">{{ t('login_to_buy') }}</a>
                </p>
              </div>
            </div>

            <div class="empty-state" *ngIf="sortedProducts.length === 0">
              <i class="fas fa-search"></i>
              <h3>{{ t('no_products') }}</h3>
              <p>{{ t('try_another') }}</p>
              <button class="btn-primary" (click)="clearSearch(); filterCategory(null)">
                {{ t('see_all') }}
              </button>
            </div>
          </div>
        </main>
      </div>

      <div class="toast success" *ngIf="toast"><i class="fas fa-check-circle"></i> {{ toast }}</div>
      <div class="toast error" *ngIf="toastError"><i class="fas fa-exclamation-circle"></i> {{ toastError }}</div>
    </div>
  `,
  styles: [`
    .catalog-page { padding-bottom: 40px; }
    .hero-banner { background: linear-gradient(135deg, var(--primary) 0%, #c1121f 100%); color: white; padding: 48px 20px; text-align: center; margin-bottom: 32px; }
    .hero-content h1 { font-size: 36px; font-weight: 700; margin-bottom: 8px; }
    .hero-content p { font-size: 16px; opacity: 0.9; }
    .container { max-width: 1200px; margin: 0 auto; padding: 0 20px; }
    .filters-bar { display: flex; align-items: center; gap: 16px; margin-bottom: 24px; flex-wrap: wrap; }
    .search-box { flex: 1; position: relative; min-width: 280px; }
    .search-box i:first-child { position: absolute; left: 14px; top: 50%; transform: translateY(-50%); color: var(--text-muted); }
    .search-box input { padding-left: 42px; padding-right: 40px; height: 44px; border-radius: 10px; font-size: 14px; width: 100%; border: 1px solid var(--border); background: var(--bg-card); color: var(--text); }
    .search-box input:focus { outline: none; border-color: var(--primary); }
    .clear-search { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: var(--text-muted); cursor: pointer; }
    .results-count { font-size: 13px; color: var(--text-muted); white-space: nowrap; }
    .catalog-layout { display: grid; grid-template-columns: 220px 1fr; gap: 24px; align-items: start; }
    .sidebar { position: sticky; top: 80px; }
    .sidebar-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; padding: 16px; margin-bottom: 16px; }
    .sidebar-card h3 { font-size: 14px; font-weight: 700; margin-bottom: 12px; display: flex; align-items: center; gap: 8px; }
    .category-list, .sort-list { list-style: none; padding: 0; margin: 0; }
    .category-list li, .sort-list li { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 8px; cursor: pointer; font-size: 13px; color: var(--text-muted); transition: all 0.2s; margin-bottom: 2px; }
    .category-list li:hover, .sort-list li:hover, .category-list li.active, .sort-list li.active { background: rgba(230,57,70,0.1); color: var(--primary); font-weight: 600; }
    .cat-count { margin-left: auto; background: var(--bg); border: 1px solid var(--border); border-radius: 10px; padding: 1px 7px; font-size: 11px; color: var(--text-muted); }
    .products-area { position: relative; min-height: 400px; }
    .loading-overlay { display: flex; align-items: center; justify-content: center; min-height: 300px; }
    .spinner { text-align: center; color: var(--primary); }
    .spinner i { font-size: 36px; display: block; margin-bottom: 12px; }
    .spinner p { font-size: 14px; color: var(--text-muted); }
    .products-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 20px; }
    .product-card { background: var(--bg-card); border: 1px solid var(--border); border-radius: 12px; overflow: hidden; transition: transform 0.2s, box-shadow 0.2s; }
    .product-card:hover { transform: translateY(-4px); box-shadow: 0 12px 32px rgba(0,0,0,0.12); }
    .product-image { position: relative; height: 220px; overflow: hidden; background: #f5f5f5; }
    .product-image img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.3s; }
    .product-card:hover .product-image img { transform: scale(1.05); }
    .product-badges { position: absolute; top: 8px; left: 8px; display: flex; flex-direction: column; gap: 4px; }
    .badge-out { background: #dc2626; color: white; font-size: 10px; padding: 3px 8px; border-radius: 4px; font-weight: 600; }
    .badge-low { background: #d97706; color: white; font-size: 10px; padding: 3px 8px; border-radius: 4px; font-weight: 600; }
    .product-overlay { position: absolute; bottom: 0; left: 0; right: 0; background: linear-gradient(transparent, rgba(0,0,0,0.7)); padding: 20px 12px 12px; transform: translateY(100%); transition: transform 0.3s; }
    .product-card:hover .product-overlay { transform: translateY(0); }
    .quick-add { width: 100%; background: white; color: var(--primary); border: none; padding: 8px; border-radius: 8px; font-size: 13px; font-weight: 600; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; }
    .quick-add:hover { background: var(--primary); color: white; }
    .quick-add:disabled { opacity: 0.5; cursor: not-allowed; }
    .product-info { padding: 14px; }
    .category-tag { font-size: 10px; color: var(--primary); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
    .product-name { font-size: 14px; font-weight: 600; margin: 4px 0 6px; color: var(--text); line-height: 1.3; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .product-desc { font-size: 12px; color: var(--text-muted); margin-bottom: 12px; line-height: 1.4; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    .product-footer { display: flex; align-items: center; justify-content: space-between; }
    .price { font-size: 17px; font-weight: 700; color: var(--primary); }
    .add-btn { background: var(--primary); color: white; border: none; width: 36px; height: 36px; border-radius: 8px; font-size: 15px; cursor: pointer; display: flex; align-items: center; justify-content: center; transition: background 0.2s; flex-shrink: 0; }
    .add-btn:hover { background: var(--primary-dark); }
    .add-btn:disabled { opacity: 0.4; cursor: not-allowed; }
    .login-hint { font-size: 11px; color: var(--text-muted); margin-top: 6px; }
    .login-hint a { color: var(--primary); cursor: pointer; font-weight: 600; }
    .empty-state { grid-column: 1/-1; text-align: center; padding: 80px 20px; color: var(--text-muted); }
    .empty-state i { font-size: 48px; display: block; margin-bottom: 16px; }
    .empty-state h3 { font-size: 20px; font-weight: 600; margin-bottom: 8px; color: var(--text); }
    .empty-state p { margin-bottom: 24px; }
    .toast { position: fixed; bottom: 32px; right: 32px; padding: 14px 24px; border-radius: 10px; font-size: 14px; font-weight: 500; display: flex; align-items: center; gap: 8px; box-shadow: 0 4px 20px rgba(0,0,0,0.2); animation: slideIn 0.3s ease; z-index: 9999; }
    .toast.success { background: #16a34a; color: white; }
    .toast.error { background: #dc2626; color: white; }
    @keyframes slideIn { from { transform: translateX(120px); opacity: 0; } to { transform: translateX(0); opacity: 1; } }
    @media (max-width: 768px) { .catalog-layout { grid-template-columns: 1fr; } .sidebar { position: static; } .hero-content h1 { font-size: 24px; } }
  `]
})
export class CatalogComponent implements OnInit {
  allProducts: any[] = [];
  products: any[] = [];
  categories: any[] = [];
  selectedCategory: number | null = null;
  search = '';
  sortBy = 'default';
  loading = false;
  toast = '';
  toastError = '';
  addingId: number | null = null;
  totalProducts = 0;

  private searchSubject = new Subject<string>();

  private translations: any = {
    pt: {
      welcome: 'Bem-vindo à ShopAO',
      subtitle: 'Os melhores produtos ao melhor preço em Angola',
      search: 'Pesquisar produtos...',
      products_found: 'produtos encontrados',
      categories: 'Categorias',
      all_products: 'Todos os produtos',
      sort_by: 'Ordenar por',
      relevance: 'Relevância',
      price_low: 'Preço: menor primeiro',
      price_high: 'Preço: maior primeiro',
      name_az: 'Nome A-Z',
      loading: 'A carregar produtos...',
      out_of_stock: 'Esgotado',
      last_units: 'Últimas unidades',
      add_to_cart: 'Adicionar ao carrinho',
      no_products: 'Nenhum produto encontrado',
      try_another: 'Tenta pesquisar por outro termo',
      see_all: 'Ver todos os produtos',
      login_to_buy: 'Entra para comprar',
      added: 'adicionado ao carrinho!',
      error_add: 'Erro ao adicionar',
    },
    en: {
      welcome: 'Welcome to ShopAO',
      subtitle: 'The best products at the best price in Angola',
      search: 'Search products...',
      products_found: 'products found',
      categories: 'Categories',
      all_products: 'All products',
      sort_by: 'Sort by',
      relevance: 'Relevance',
      price_low: 'Price: low to high',
      price_high: 'Price: high to low',
      name_az: 'Name A-Z',
      loading: 'Loading products...',
      out_of_stock: 'Out of stock',
      last_units: 'Last units',
      add_to_cart: 'Add to cart',
      no_products: 'No products found',
      try_another: 'Try searching for something else',
      see_all: 'See all products',
      login_to_buy: 'Login to buy',
      added: 'added to cart!',
      error_add: 'Error adding to cart',
    }
  };

  private categoryTranslations: any = {
    'Electrónica':              { pt: 'Electrónica',              en: 'Electronics' },
    'Telemóveis':               { pt: 'Telemóveis',               en: 'Mobile Phones' },
    'Computadores':             { pt: 'Computadores',             en: 'Computers' },
    'Vestuário Masculino':      { pt: 'Vestuário Masculino',      en: "Men's Clothing" },
    'Vestuário Feminino':       { pt: 'Vestuário Feminino',       en: "Women's Clothing" },
    'Calçado':                  { pt: 'Calçado',                  en: 'Footwear' },
    'Acessórios':               { pt: 'Acessórios',               en: 'Accessories' },
    'Casa & Cozinha':           { pt: 'Casa & Cozinha',           en: 'Home & Kitchen' },
    'Desporto & Fitness':       { pt: 'Desporto & Fitness',       en: 'Sports & Fitness' },
    'Alimentação':              { pt: 'Alimentação',              en: 'Food & Nutrition' },
    'Livros & Educação':        { pt: 'Livros & Educação',        en: 'Books & Education' },
    'Beleza & Cuidado Pessoal': { pt: 'Beleza & Cuidado Pessoal', en: 'Beauty & Personal Care' },
  };

  t(key: string): string {
    const lang = this.state.lang();
    return this.translations[lang]?.[key] || this.translations['pt'][key] || key;
  }

  tCat(name: string): string {
    const lang = this.state.lang();
    return this.categoryTranslations[name]?.[lang] || name;
  }

  constructor(
    public state: StateService,
    private productService: ProductService,
    private cartService: CartService,
    public router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadAllProducts();
    this.searchSubject.pipe(debounceTime(400), distinctUntilChanged()).subscribe(term => {
      this.search = term;
      this.applyFilters();
    });
  }

  get sortedProducts(): any[] {
    let sorted = [...this.products];
    switch (this.sortBy) {
      case 'price_asc': return sorted.sort((a, b) => a.price - b.price);
      case 'price_desc': return sorted.sort((a, b) => b.price - a.price);
      case 'name': return sorted.sort((a, b) => a.name.localeCompare(b.name));
      default: return sorted;
    }
  }

  loadAllProducts(): void {
    this.loading = true;
    this.cdr.detectChanges();
    this.productService.getProducts().subscribe({
      next: (res) => {
        this.allProducts = res;
        this.totalProducts = res.length;
        this.buildCategories(res);
        this.applyFilters();
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; this.cdr.detectChanges(); }
    });
  }

  buildCategories(products: any[]): void {
    const map = new Map<number, any>();
    products.forEach(p => {
      if (!map.has(p.category_id)) {
        map.set(p.category_id, { id: p.category_id, name: p.category_name, count: 0 });
      }
      map.get(p.category_id).count++;
    });
    this.categories = Array.from(map.values());
    this.cdr.detectChanges();
  }

  applyFilters(): void {
    let filtered = [...this.allProducts];
    if (this.selectedCategory) filtered = filtered.filter(p => p.category_id === this.selectedCategory);
    if (this.search.trim()) {
      const term = this.search.toLowerCase().trim();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(term) ||
        p.description?.toLowerCase().includes(term) ||
        p.category_name?.toLowerCase().includes(term)
      );
    }
    this.products = filtered;
    this.cdr.detectChanges();
  }

  filterCategory(id: number | null): void { this.selectedCategory = id; this.applyFilters(); }
  onSearchChange(term: string): void { this.searchSubject.next(term); }
  clearSearch(): void { this.search = ''; this.applyFilters(); }
  setSort(sort: string): void { this.sortBy = sort; this.cdr.detectChanges(); }

  onImgError(event: any, product: any): void {
    const fallback = `https://picsum.photos/id/${(product.id % 100) + 1}/400/400`;
    if (event.target.src !== fallback) event.target.src = fallback;
    this.cdr.detectChanges();
  }

  addToCart(product: any): void {
    if (!this.state.isLoggedIn()) { this.router.navigate(['/login']); return; }
    this.addingId = product.id;
    this.cdr.detectChanges();
    this.cartService.addToCart(product.id).subscribe({
      next: () => {
        this.addingId = null;
        this.toast = `${product.name} ${this.t('added')}`;
        this.cdr.detectChanges();
        setTimeout(() => { this.toast = ''; this.cdr.detectChanges(); }, 3000);
      },
      error: (err) => {
        this.addingId = null;
        this.toastError = err.error?.error || this.t('error_add');
        this.cdr.detectChanges();
        setTimeout(() => { this.toastError = ''; this.cdr.detectChanges(); }, 3000);
      }
    });
  }
}