import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { routes } from './app.routes';
import { keepSignedIn } from './identity';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    // Angular copies the cookie XSRF-TOKEN into the header X-XSRF-TOKEN of each change by itself.
    provideHttpClient(withInterceptors([keepSignedIn])),
  ],
};
