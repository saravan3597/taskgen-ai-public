import { Routes } from '@angular/router';
import { Cart } from './features/cart/cart';
import { Home } from './features/home/home';
import { Authenticate } from './features/authenticate/authenticate';
import { PassphraseGuard } from './guards/passphrase.guard';
import { CanDeactivateGuard } from './guards/can-deactivate.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'authenticate',
    pathMatch: 'full',
  },
  {
    path: 'authenticate',
    component: Authenticate,
    pathMatch: 'full',
  },
  {
    path: 'home',
    component: Home,
    pathMatch: 'full',
    canActivate: [PassphraseGuard],
    canDeactivate: [CanDeactivateGuard],
  },
  {
    path: 'cart',
    component: Cart,
    pathMatch: 'full',
    canActivate: [PassphraseGuard],
  },
];
