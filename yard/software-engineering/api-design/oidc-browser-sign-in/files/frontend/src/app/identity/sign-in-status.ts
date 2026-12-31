import { Component, inject } from '@angular/core';
import { Identity } from './identity';

@Component({
  selector: 'app-sign-in-status',
  template: `
    @if (identity.person(); as person) {
      <span>Signed in as {{ person.name }}</span>
      <button type="button" (click)="identity.signOut()">Sign out</button>
    } @else {
      <button type="button" (click)="identity.signIn()">Sign in</button>
    }
  `,
})
export class SignInStatus {
  protected readonly identity = inject(Identity);
}
