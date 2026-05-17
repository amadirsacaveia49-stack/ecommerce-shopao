import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink, Router } from '@angular/router';
import { AuthService } from '../../services/auth';
import { StateService } from '../../services/state';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card card">
        <div class="auth-header">
          <i class="fas fa-user-plus logo-icon"></i>
          <h1>{{ state.lang() === 'pt' ? 'Criar conta' : 'Create account' }}</h1>
          <p>{{ state.lang() === 'pt' ? 'Junta-te à ShopAO' : 'Join ShopAO today' }}</p>
        </div>

        <div class="alert error" *ngIf="error">
          <i class="fas fa-exclamation-circle"></i> {{ error }}
        </div>
        <div class="alert success" *ngIf="success">
          <i class="fas fa-check-circle"></i> {{ success }}
        </div>

        <div class="form-group">
          <label>{{ state.lang() === 'pt' ? 'Nome completo' : 'Full name' }}</label>
          <div class="input-wrap">
            <i class="fas fa-user"></i>
            <input type="text" [(ngModel)]="name"
              [placeholder]="state.lang() === 'pt' ? 'O teu nome' : 'Your name'"
              (keyup.enter)="register()"/>
          </div>
        </div>

        <div class="form-group">
          <label>Email</label>
          <div class="input-wrap">
            <i class="fas fa-envelope"></i>
            <input type="email" [(ngModel)]="email"
              placeholder="exemplo@email.com"
              (keyup.enter)="register()"/>
          </div>
        </div>

        <div class="form-group">
          <label>Password</label>
          <div class="input-wrap">
            <i class="fas fa-lock"></i>
            <input [type]="showPass ? 'text' : 'password'"
              [(ngModel)]="password"
              placeholder="••••••••"
              (keyup.enter)="register()"/>
            <i class="fas toggle-pass"
              [class.fa-eye]="!showPass"
              [class.fa-eye-slash]="showPass"
              (click)="showPass = !showPass"></i>
          </div>
        </div>

        <div class="form-group">
          <label>{{ state.lang() === 'pt' ? 'Confirmar password' : 'Confirm password' }}</label>
          <div class="input-wrap">
            <i class="fas fa-lock"></i>
            <input [type]="showPass ? 'text' : 'password'"
              [(ngModel)]="confirmPassword"
              placeholder="••••••••"
              (keyup.enter)="register()"/>
          </div>
        </div>

        <button class="btn-primary full" (click)="register()" [disabled]="loading">
          <span *ngIf="loading"><i class="fas fa-spinner fa-spin"></i></span>
          <span *ngIf="!loading">{{ state.lang() === 'pt' ? 'Criar conta' : 'Create account' }}</span>
        </button>

        <div class="auth-footer">
          <p>{{ state.lang() === 'pt' ? 'Já tens conta?' : 'Already have an account?' }}
            <a routerLink="/login">{{ state.lang() === 'pt' ? 'Entrar' : 'Sign in' }}</a>
          </p>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .auth-page {
      min-height: calc(100vh - 64px);
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 20px;
      background: var(--bg);
    }
    .auth-card {
      width: 100%;
      max-width: 420px;
      padding: 40px;
    }
    .auth-header {
      text-align: center;
      margin-bottom: 32px;
    }
    .logo-icon {
      font-size: 40px;
      color: var(--primary);
      margin-bottom: 12px;
      display: block;
    }
    .auth-header h1 { font-size: 24px; font-weight: 700; margin-bottom: 6px; }
    .auth-header p { color: var(--text-muted); font-size: 14px; }
    .form-group { margin-bottom: 20px; }
    .form-group label {
      display: block;
      font-size: 13px;
      font-weight: 600;
      margin-bottom: 8px;
    }
    .input-wrap {
      position: relative;
      display: flex;
      align-items: center;
    }
    .input-wrap > i:first-child {
      position: absolute;
      left: 14px;
      color: var(--text-muted);
      font-size: 14px;
    }
    .input-wrap input { padding-left: 40px; padding-right: 40px; }
    .toggle-pass {
      position: absolute;
      right: 14px;
      color: var(--text-muted);
      cursor: pointer;
      font-size: 14px;
    }
    .alert {
      padding: 12px 16px;
      border-radius: 8px;
      margin-bottom: 20px;
      font-size: 13px;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .alert.error { background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; }
    .alert.success { background: #dcfce7; color: #16a34a; border: 1px solid #bbf7d0; }
    .full { width: 100%; padding: 12px; font-size: 15px; }
    .auth-footer {
      text-align: center;
      margin-top: 24px;
      font-size: 13px;
      color: var(--text-muted);
    }
    .auth-footer a { color: var(--primary); font-weight: 600; }
  `]
})
export class RegisterComponent {
  name = '';
  email = '';
  password = '';
  confirmPassword = '';
  showPass = false;
  error = '';
  success = '';
  loading = false;

  constructor(
    public state: StateService,
    private auth: AuthService,
    private router: Router
  ) {}

  register(): void {
    this.error = '';
    this.success = '';
    const lang = this.state.lang();

    if (!this.name || !this.email || !this.password || !this.confirmPassword) {
      this.error = lang === 'pt' ? 'Preenche todos os campos' : 'Fill all fields';
      return;
    }
    if (this.password !== this.confirmPassword) {
      this.error = lang === 'pt' ? 'As passwords não coincidem' : 'Passwords do not match';
      return;
    }
    if (this.password.length < 6) {
      this.error = lang === 'pt' ? 'Password com mínimo 6 caracteres' : 'Min 6 characters';
      return;
    }

    this.loading = true;
    this.auth.register({ name: this.name, email: this.email, password: this.password }).subscribe({
      next: () => this.router.navigate(['/catalog']),
      error: (err) => {
        this.error = err.error?.error || (lang === 'pt' ? 'Erro ao registar' : 'Register error');
        this.loading = false;
      }
    });
  }
}