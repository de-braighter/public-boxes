import { inject } from '@angular/core';
import { CanActivateFn } from '@angular/router';
import { Identity } from './identity';

/** Asks for the sign-in before a page opens, so nobody loses what they typed. The backend guards the data itself. */
export const signedInOnly: CanActivateFn = async () => {
  const identity = inject(Identity);
  if (await identity.refresh()) return true;
  identity.signIn();
  return false;
};
