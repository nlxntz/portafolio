import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

const API_PATH = '/api/';
const LOGIN_PATH = '/api/auth/login';

/**
 * Sends the JWT to every API call except login, and ends the session when the
 * backend rejects it (expired or revoked token) instead of leaving a broken dashboard.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  if (!token || !req.url.includes(API_PATH) || req.url.includes(LOGIN_PATH)) {
    return next(req);
  }

  const authorizedRequest = req.clone({
    setHeaders: { Authorization: `Bearer ${token}` }
  });

  return next(authorizedRequest).pipe(
    catchError((error: unknown) => {
      if (error instanceof HttpErrorResponse && error.status === 401) {
        authService.logout();
        router.navigate(['/admin/login'], { queryParams: { reason: 'expired' } });
      }
      return throwError(() => error);
    })
  );
};
