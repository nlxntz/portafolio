import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface User {
  id: number;
  username: string;
  email: string;
}

export interface AuthResponse {
  status: string;
  token: string;
  user: User;
  expires_in: number;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = environment.apiUrl;
  private tokenKey = 'portfolio_jwt_token';
  private userKey = 'portfolio_user_data';

  // Reactividad moderna con Signals
  currentUser = signal<User | null>(this.getStoredUser());
  isAuthenticated = signal<boolean>(this.hasValidToken());

  constructor(private http: HttpClient) {}

  login(credentials: { login: string; password: string }): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/auth/login`, credentials).pipe(
      tap(response => {
        if (response.token) {
          localStorage.setItem(this.tokenKey, response.token);
          localStorage.setItem(this.userKey, JSON.stringify(response.user));
          this.currentUser.set(response.user);
          this.isAuthenticated.set(true);
        }
      })
    );
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    this.currentUser.set(null);
    this.isAuthenticated.set(false);
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  /** True only for a stored token that has not expired; clears an expired session. */
  isLoggedIn(): boolean {
    if (this.hasValidToken()) {
      return true;
    }

    if (this.getToken()) {
      this.logout();
    }
    return false;
  }

  private hasValidToken(): boolean {
    const token = this.getToken();
    if (!token) return false;

    const expiresAt = this.readExpiration(token);
    return expiresAt !== null && expiresAt * 1000 > Date.now();
  }

  /**
   * Reads the `exp` claim (seconds since epoch) without verifying the signature:
   * the backend still verifies every request, this only avoids using a dead session.
   */
  private readExpiration(token: string): number | null {
    const payload = token.split('.')[1];
    if (!payload) return null;

    try {
      const json = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
      return typeof json.exp === 'number' ? json.exp : null;
    } catch {
      return null;
    }
  }

  private getStoredUser(): User | null {
    const raw = localStorage.getItem(this.userKey);
    if (!raw) return null;
    try {
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
}
