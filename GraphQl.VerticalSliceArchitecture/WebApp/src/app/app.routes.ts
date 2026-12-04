import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./core/layout/layout').then((m) => m.Layout),
    children: [
      {
        path: '',
        loadChildren: () => import('./features/dashboard/routes'),
      },
      {
        path: 'heroes',
        loadChildren: () => import('./features/heroes/routes'),
      },
      {
        path: 'teams',
        loadChildren: () => import('./features/teams/routes'),
      },
    ],
  },
  {
    path: '**',
    loadComponent: () => import('./core/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: 'Página não encontrada',
  },
];
