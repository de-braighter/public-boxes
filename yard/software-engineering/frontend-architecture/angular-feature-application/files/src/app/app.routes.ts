import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'order' },
  {
    path: 'order',
    title: 'Place an order',
    loadComponent: () => import('./order').then((feature) => feature.OrderPage),
  },
];
