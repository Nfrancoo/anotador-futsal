import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: 'home',
    loadComponent: () => import('./home/home.page').then((m) => m.HomePage),
  },
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'convocatoria',
    loadComponent: () => import('./convocatoria/convocatoria.component').then((m) => m.ConvocatoriaPage),
  },
  {
    path: 'planilla',
    loadComponent: () => import('./planilla/planilla.component').then((m) => m.PlanillaComponent),
  },
];
