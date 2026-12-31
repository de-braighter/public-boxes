import { Routes } from '@angular/router';
import { signedInOnly } from './identity';

export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'order' },
  {
    path: 'order',
    title: 'Place an order',
    canActivate: [signedInOnly],
    loadComponent: () => import('./order').then((feature) => feature.OrderPage),
  },
];
