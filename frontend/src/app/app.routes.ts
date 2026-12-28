import { Routes } from '@angular/router';
import { PortfolioComponent } from './features/portfolio/portfolio.component';
import { AdminLoginComponent } from './features/admin/login/admin-login.component';
import { AdminDashboardComponent } from './features/admin/dashboard/admin-dashboard.component';
import { ExperienceComponent } from './features/experience/experience.component';
import { authGuard } from './core/guards/auth.guard';
import { environment } from '../environments/environment';

// Área administrativa (CMS): necesita el backend, no existe en GitHub Pages
const adminRoutes: Routes = [
  {
    path: 'admin/login',
    component: AdminLoginComponent,
    title: 'Login CMS — Portafolio Nicolás Lintz'
  },
  {
    path: 'admin/dashboard',
    component: AdminDashboardComponent,
    canActivate: [authGuard],
    title: 'Dashboard CMS — Nicolás Lintz'
  }
];

export const routes: Routes = [
  // Sitio público
  {
    path: '',
    // GitHub Pages muestra el recorrido en 3D; con backend, el portafolio que se edita desde el CMS
    component: environment.staticSite ? ExperienceComponent : PortfolioComponent,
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
