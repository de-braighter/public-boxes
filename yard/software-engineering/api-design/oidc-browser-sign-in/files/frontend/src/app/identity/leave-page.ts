import { DOCUMENT } from '@angular/common';
import { InjectionToken, inject } from '@angular/core';

/** Opens an address outside the application. A test replaces it. */
export const LEAVE_PAGE_FOR = new InjectionToken<(address: string) => void>('LEAVE_PAGE_FOR', {
  providedIn: 'root',
  factory: () => {
    const { location } = inject(DOCUMENT);
    return (address) => location.assign(address);
  },
});
