import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { SignInStatus } from './identity';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, SignInStatus],
  template: `
    <header>Shop</header>
    <app-sign-in-status />
    <main><router-outlet /></main>
  `,
})
export class App {}
