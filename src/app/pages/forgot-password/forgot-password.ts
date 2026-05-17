import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { StateService } from '../../services/state';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  template: `
    <div class="auth-page">
      <div class="auth-card card">
        <div class="auth-header">
          <i class="fas fa-key logo-icon"></i>
          <h1>{{ state.lang() === 'pt' ? 'Recuperar password' : 'Reset password' }}</h1>
          <p>{{ state.lang() === 'pt' ? 'Insere o teu email para receber o código' : 'Enter your email to receive the code' }}</p>
        </div>

        <div class="alert error" *ngIf="error">
          <i class="fas fa-exclamation-circle"></i> {{ error }}
        </div>
        <div class="alert success" *ngIf="success">
          <i class="fas fa-check-circle"></i> {{ success }}
        </div>

        <!-- Passo 1: Email -->
        <ng-container *ngIf="!tokenSent">
          <div class="form-group">
            <label>Email</label>
            <div class="input-wrap">
              <i class="fas fa-envelope"></i>
              <input type="email" [(ngModel)]="email"
                placeholder="exemplo@email.com"
                (keyup.enter)="sendReset()"/>
            </div>
          </div>
          <button class="btn-primary full" (click)="sendReset()" [disabled]="loading">
            <span *ngIf="loading"><i class="fas fa-spinner fa-spin"></i></span>
            <span *ngIf="!loading">{{ state.lang() === 'pt' ? 'Enviar código' : 'Send code' }}</span>
          </button>
        </ng-container>

        <!-- Passo 2: Token + Nova password -->
        <ng-container *ngIf="tokenSent">
          <div class="form-group">
            <label>{{ state.lang() === 'pt' ? 'Código de recuperação' : 'Reset code' }}</label>
            <div class="input-wrap">
              <i class="fas fa-key"></i>
              <input type="text" [(ngModel)]="token" placeholder="Cole o código aqui"/>
            </div>
          </div>
          <div class="form-group">
            <label>{{ state.lang() === 'pt' ? 'Nova password' : 'New password' }}</label>
            <div class="input-wrap">
              <i class="fas fa-lock"></i>
              <input [type]="showPass ? 'text' : 'password'"
                [(ngModel)]="newPassword" placeholder="••••••••"/>
              <i class="fas toggle-pass"
                [class.fa-eye]="!showPass"
                [class.fa-eye-slash]="showPass"
                (click)="showPass = !showPass"></i>
            </div>
          </div>
          <button class="btn-primary full" (click)="resetPassword()" [disabled]="loading">
            <span *ngIf="loading"><i class="fas fa-spinner fa-spin"></i></span>
            <span *ngIf="!loading">{{ state.lang() === 'pt' ? 'Redefinir password' : 'Reset password' }}</span>
          </button>
        </ng-container>

        <div class="auth-footer">
          <a routerLink="/login">
            <i class="fas fa-arrow-left"></i>
            {{ state.lang() === 'pt' ? 'Voltar ao login' : 'Back to login' }}
          </a>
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
    .auth-card { width: 100%; max-width: 420px; padding: 40px; }
    .auth-header { text-align: center; margin-bottom: 32px; }
    .logo-icon { font-size: 40px; color: var(--primary); margin-bottom: 12px; display: block; }
    .auth-header h1 { font-size: 24px; font-weight: 700; margin-bottom: 6px; }
    .auth-header p { color: var(--text-muted); font-size: 14px; }
    .form-group { margin-bottom: 20px; }
    .form-group label { display: block; font-size: 13px; font-weight: 600; margin-bottom: 8px; }
    .input-wrap { position: relative; display: flex; align-items: center; }
    .input-wrap > i:first-child { position: absolute; left: 14px; color: var(--text-muted); font-size: 14px; }
    .input-wrap input { padding-left: 40px; padding-right: 40px; }
    .toggle-pass { position: absolute; right: 14px; color: var(--text-muted); cursor: pointer; font-size: 14px; }
    .alert { padding: 12px 16px; border-radius: 8px; margin-bottom: 20px; font-size: 13px; display: flex; align-items: center; gap: 8px; }
    .alert.error { background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; }
    .alert.success { background: #dcfce7; color: #16a34a; border: 1px solid #bbf7d0; }
    .full { width: 100%; padding: 12px; font-size: 15px; }
    .auth-footer { text-align: center; margin-top: 24px; font-size: 13px; }
    .auth-footer a { color: var(--primary); font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 6px; }
  `]
})
export class ForgotPasswordComponent {
  email = '';
  token = '';
  newPassword = '';
  showPass = false;
  tokenSent = false;
  error = '';
  success = '';
  loading = false;

  constructor(public state: StateService, private auth: AuthService) {}

  sendReset(): void {
    this.error = '';
    if (!this.email) {
      this.error = this.state.lang() === 'pt' ? 'Insere o teu email' : 'Enter your email';
      return;
    }
    this.loading = true;
    this.auth.forgotPassword(this.email).subscribe({
      next: (res: any) => {
        this.loading = false;
        this.tokenSent = true;
        this.success = this.state.lang() === 'pt'
          ? 'Código gerado! Copia o token abaixo (em produção seria enviado por email).'
          : 'Code generated! Copy the token below (in production it would be sent by email).';
        if (res.reset_token) {
          this.token = res.reset_token;
        }
      },
      error: (err) => {
        this.error = err.error?.error || 'Erro';
        this.loading = false;
      }
    });
  }

  resetPassword(): void {
    this.error = '';
    if (!this.token || !this.newPassword) {
      this.error = this.state.lang() === 'pt' ? 'Preenche todos os campos' : 'Fill all fields';
      return;
    }
    if (this.newPassword.length < 6) {
      this.error = this.state.lang() === 'pt' ? 'Mínimo 6 caracteres' : 'Min 6 characters';
      return;
    }
    this.loading = true;
    this.auth.resetPassword(this.token, this.newPassword).subscribe({
      next: () => {
        this.success = this.state.lang() === 'pt' ? 'Password alterada com sucesso!' : 'Password changed successfully!';
        this.loading = false;
        this.tokenSent = false;
      },
      error: (err) => {
        this.error = err.error?.error || 'Erro';
        this.loading = false;
      }
    });
  }
}