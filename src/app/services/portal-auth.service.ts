import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface PortalUser {
  id: string;
  username: string;
  name: string;
  email?: string | null;
}

interface LoginResponse {
  accessToken: string;
  user: PortalUser;
}

@Injectable({ providedIn: 'root' })
export class PortalAuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly tokenKey = 'portalAuthToken';
  private readonly userKey = 'portalUser';

  login(username: string, password: string): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${environment.apiBaseUrl}/auth/login`, {
      username,
      password,
    }).pipe(tap((response) => {
      localStorage.setItem(this.tokenKey, response.accessToken);
      localStorage.setItem(this.userKey, JSON.stringify(response.user));
    }));
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  getUser(): PortalUser | null {
    const userValue = localStorage.getItem(this.userKey);
    if (!userValue) return null;

    try {
      return JSON.parse(userValue) as PortalUser;
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    return Boolean(this.getToken());
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.router.navigate(['/login']);
  }
}
