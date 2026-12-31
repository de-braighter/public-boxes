import { HttpErrorResponse, HttpInterceptorFn, HttpStatusCode } from '@angular/common/http';
import { inject } from '@angular/core';
import { tap } from 'rxjs';
import { Identity, SIGNED_IN_PERSON_URL } from './identity';

/** Leads to the sign-in when the session has ended while a page was open. */
export const keepSignedIn: HttpInterceptorFn = (request, next) => {
  if (request.url === SIGNED_IN_PERSON_URL) return next(request);
  const identity = inject(Identity);
  const signInAgain = (error: unknown) => {
    if (error instanceof HttpErrorResponse && error.status === HttpStatusCode.Unauthorized) identity.signIn();
  };
  return next(request).pipe(tap({ error: signInAgain }));
};
