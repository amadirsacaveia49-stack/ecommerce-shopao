import { Component, OnInit, OnDestroy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { StateService } from '../../services/state';

@Component({
  selector: 'app-admin-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="admin-login-page">
      <div class="login-card">
        <div class="login-header">
          <div class="shield-icon">
            <i class="fas fa-shield-alt"></i>
          </div>
          <h1>Área Restrita</h1>
          <p>Acesso exclusivo para administradores ShopAO</p>
        </div>

        <div class="blocked-alert" *ngIf="isBlocked">
          <i class="fas fa-ban"></i>
          <div>
            <strong>Acesso temporariamente bloqueado</strong>
            <p>Demasiadas tentativas falhadas. Aguarda {{ blockSeconds }}s antes de tentar novamente.</p>
          </div>
        </div>

        <div *ngIf="!isBlocked">
          <div class="alert error" *ngIf="error">
            <i class="fas fa-exclamation-triangle"></i> {{ error }}
          </div>

          <div class="attempts-warning" *ngIf="attempts > 0 && attempts < maxAttempts">
            <i class="fas fa-exclamation-circle"></i>
            {{ maxAttempts - attempts }} tentativa(s) restante(s) antes do bloqueio
          </div>

          <div class="form-group">
            <label><i class="fas fa-envelope"></i> Email de administrador</label>
            <input type="email" [(ngModel)]="email"
              placeholder="admin@ecommerce.ao"
              [disabled]="loading"
              (keyup.enter)="login()"/>
          </div>

          <div class="form-group">
            <label><i class="fas fa-lock"></i> Password</label>
            <div class="input-wrap">
              <input [type]="showPass ? 'text' : 'password'"
                [(ngModel)]="password"
                placeholder="••••••••"
                [disabled]="loading"
                (keyup.enter)="login()"/>
              <button class="toggle-btn" type="button" (click)="showPass = !showPass">
                <i class="fas" [class.fa-eye]="!showPass" [class.fa-eye-slash]="showPass"></i>
              </button>
            </div>
          </div>

          <button class="login-btn" (click)="login()" [disabled]="loading">
            <span *ngIf="loading"><i class="fas fa-spinner fa-spin"></i> A verificar...</span>
            <span *ngIf="!loading"><i class="fas fa-sign-in-alt"></i> Entrar no painel</span>
          </button>
        </div>

        <div class="security-info">
          <i class="fas fa-lock"></i> Sessão cifrada com JWT · Tentativas limitadas
        </div>

        <div class="back-link" (click)="router.navigate(['/catalog'])">
          <i class="fas fa-arrow-left"></i> Voltar à loja
        </div>
      </div>
    </div>
  `,
  styles: [`
    .admin-login-page {
      min-height: 100vh;
      background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
    }
    .login-card {
      background: white;
      border-radius: 16px;
      padding: 40px;
      width: 100%;
      max-width: 420px;
      box-shadow: 0 20px 60px rgba(0,0,0,0.5);
    }
    .login-header { text-align: center; margin-bottom: 32px; }
    .shield-icon {
      width: 72px; height: 72px;
      background: linear-gradient(135deg, #1a1a2e, #0f3460);
      border-radius: 50%;
      display: flex; align-items: center; justify-content: center;
      margin: 0 auto 16px;
    }
    .shield-icon i { font-size: 32px; color: white; }
    .login-header h1 { font-size: 24px; font-weight: 700; color: #1a1a2e; margin-bottom: 6px; }
    .login-header p { font-size: 13px; color: #666; }
    .blocked-alert {
      background: #fee2e2; border: 1px solid #fecaca; border-radius: 10px;
      padding: 16px; display: flex; align-items: flex-start; gap: 12px;
      margin-bottom: 20px; color: #dc2626;
    }
    .blocked-alert i { font-size: 20px; flex-shrink: 0; }
    .blocked-alert strong { display: block; margin-bottom: 4px; font-size: 14px; }
    .blocked-alert p { font-size: 13px; margin: 0; }
    .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; font-size: 13px; display: flex; align-items: center; gap: 8px; }
    .alert.error { background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; }
    .attempts-warning { background: #fef3c7; border: 1px solid #fde68a; color: #d97706; padding: 10px 14px; border-radius: 8px; font-size: 13px; display: flex; align-items: center; gap: 8px; margin-bottom: 16px; }
    .form-group { margin-bottom: 20px; }
    .form-group label { display: flex; align-items: center; gap: 6px; font-size: 13px; font-weight: 600; margin-bottom: 8px; color: #1a1a2e; }
    .form-group input { width: 100%; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 8px; font-size: 14px; transition: border 0.2s; color: #1a1a2e; background: white; }
    .form-group input:focus { outline: none; border-color: #0f3460; }
    .input-wrap { position: relative; }
    .input-wrap input { padding-right: 48px; }
    .toggle-btn { position: absolute; right: 12px; top: 50%; transform: translateY(-50%); background: none; border: none; color: #666; cursor: pointer; }
    .login-btn { width: 100%; padding: 14px; background: linear-gradient(135deg, #1a1a2e, #0f3460); color: white; border: none; border-radius: 10px; font-size: 15px; font-weight: 600; cursor: pointer; transition: opacity 0.2s; margin-top: 8px; }
    .login-btn:hover { opacity: 0.9; }
    .login-btn:disabled { opacity: 0.6; cursor: not-allowed; }
    .security-info { text-align: center; font-size: 12px; color: #999; margin-top: 20px; display: flex; align-items: center; justify-content: center; gap: 6px; }
    .back-link { text-align: center; margin-top: 16px; font-size: 13px; color: #666; cursor: pointer; display: flex; align-items: center; justify-content: center; gap: 6px; transition: color 0.2s; }
    .back-link:hover { color: #0f3460; }
  `]
})
export class AdminLoginComponent implements OnInit, OnDestroy {
  email = '';
  password = '';
  showPass = false;
  error = '';
  loading = false;
  attempts = 0;
  maxAttempts = 5;
  isBlocked = false;
  blockSeconds = 0;
  private blockTimer: any;

  constructor(
    public state: StateService,
    private auth: AuthService,
    public router: Router,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    if (this.state.isAdmin()) { this.router.navigate(['/admin/dashboard']); return; }
    const stored = localStorage.getItem('admin_attempts');
    if (stored) {
      const data = JSON.parse(stored);
      this.attempts = data.attempts || 0;
      if (data.blockedUntil && Date.now() < data.blockedUntil) {
        this.startBlockCountdown(data.blockedUntil);
      } else {
        this.attempts = 0;
        localStorage.removeItem('admin_attempts');
      }
    }
  }

  login(): void {
    this.error = '';
    if (!this.email || !this.password) { this.error = 'Preenche o email e a password'; return; }
    if (this.isBlocked) return;
    this.loading = true;
    this.cdr.detectChanges();
    this.auth.login({ email: this.email, password: this.password }).subscribe({
      next: (res: any) => {
        this.loading = false;
        if (res.user?.role !== 'admin') {
          this.state.logout();
          this.recordFailedAttempt();
          this.error = 'Acesso negado. Esta conta não tem privilégios de administrador.';
          this.cdr.detectChanges();
          return;
        }
        localStorage.removeItem('admin_attempts');
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err: any) => {
        this.loading = false;
        this.recordFailedAttempt();
        this.error = err.error?.error || 'Credenciais inválidas';
        this.cdr.detectChanges();
      }
    });
  }

  recordFailedAttempt(): void {
    this.attempts++;
    if (this.attempts >= this.maxAttempts) {
      const blockedUntil = Date.now() + 60000;
      localStorage.setItem('admin_attempts', JSON.stringify({ attempts: this.attempts, blockedUntil }));
      this.startBlockCountdown(blockedUntil);
    } else {
      localStorage.setItem('admin_attempts', JSON.stringify({ attempts: this.attempts }));
    }
  }

  startBlockCountdown(blockedUntil: number): void {
    this.isBlocked = true;
    this.blockTimer = setInterval(() => {
      this.blockSeconds = Math.ceil((blockedUntil - Date.now()) / 1000);
      if (this.blockSeconds <= 0) {
        clearInterval(this.blockTimer);
        this.isBlocked = false;
        this.attempts = 0;
        localStorage.removeItem('admin_attempts');
      }
      this.cdr.detectChanges();
    }, 1000);
  }

  ngOnDestroy(): void {
    if (this.blockTimer) clearInterval(this.blockTimer);
  }
}