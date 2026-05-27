import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { finalize } from 'rxjs';
import { PortalAuthService } from '../services/portal-auth.service';


@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css'
})
export class LoginComponent {

  userId = '';
  password = '';
  showPassword = false;
  isLoading = false;
  errorMessage = '';

  // Forgot Password State
  isForgotPasswordMode = false;
  forgotEmail = '';
  forgotStatusMessage = '';
  isForgotLoading = false;

  constructor(
    private router: Router,
    private authService: PortalAuthService,
  ) { }

  login(): void {
    this.errorMessage = '';

    // Basic validation
    if (!this.userId.trim() || !this.password.trim()) {
      this.errorMessage = 'Please enter both User ID and Password.';
      return;
    }

    this.isLoading = true;

    this.authService.login(this.userId, this.password)
      .pipe(finalize(() => this.isLoading = false))
      .subscribe({
        next: () => this.router.navigate(['/module-management']),
        error: () => this.errorMessage = 'Invalid User ID or Password. Please try again.',
      });
  }

  toggleForgotPassword(state: boolean): void {
    this.isForgotPasswordMode = state;
    this.errorMessage = '';
    this.forgotStatusMessage = '';
    this.userId = '';
    this.password = '';
    this.forgotEmail = '';
  }

  sendResetLink(): void {
    this.forgotStatusMessage = '';

    if (!this.forgotEmail.trim()) {
      this.errorMessage = 'Please enter your email address.';
      return;
    }

    this.isForgotLoading = true;

    // Simulate API delay
    setTimeout(() => {
      this.forgotStatusMessage = 'Password reset link sent! Check your inbox.';
      this.isForgotLoading = false;
    }, 800);
  }
}
