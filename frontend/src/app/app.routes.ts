import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { environment } from '../environments/environment';

// Área administrativa (CMS): necesita el backend, no existe en GitHub Pages
const adminRoutes: Routes = [
  {
    path: 'admin/login',
    loadComponent: () => import('./features/admin/login/admin-login.component').then(m => m.AdminLoginComponent),
    title: 'Login CMS — Portafolio Nicolás Lintz'
  },
  {
    path: 'admin/dashboard',
    loadComponent: () =>
      import('./features/admin/dashboard/admin-dashboard.component').then(m => m.AdminDashboardComponent),
    canActivate: [authGuard],
    title: 'Dashboard CMS — Nicolás Lintz'
  }
];

export const routes: Routes = [
  // Sitio público
  {
    path: '',
    // GitHub Pages muestra el recorrido en 3D; con backend, el portafolio que se edita desde el CMS
    loadComponent: environment.staticSite
      ? () => import('./features/experience/experience.component').then(m => m.ExperienceComponent)
      : () => import('./features/portfolio/portfolio.component').then(m => m.PortfolioComponent),
    title: environment.staticSite
      ? 'Nicolás Lintz, desarrollador full stack'
      : 'Nicolás Lintz — Ingeniero en Informática & Full Stack Developer'
  },

  ...(environment.staticSite ? [] : adminRoutes),

  // Fallback
  {
    path: '**',
    redirectTo: ''
  }
];
