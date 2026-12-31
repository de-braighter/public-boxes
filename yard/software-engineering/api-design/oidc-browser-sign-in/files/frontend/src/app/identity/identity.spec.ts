import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { SignInStatus, keepSignedIn, signedInOnly } from '.';
import { LEAVE_PAGE_FOR } from './leave-page';

const UNAUTHORIZED = { status: 401, statusText: 'Unauthorized' };

@Component({ imports: [SignInStatus], template: '<app-sign-in-status />secret' })
class GuardedPage {}

describe('identity', () => {
  const leavePageFor = vi.fn();
  let server: HttpTestingController;

  beforeEach(() => {
    leavePageFor.mockReset();
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([keepSignedIn])),
        provideHttpClientTesting(),
        { provide: LEAVE_PAGE_FOR, useValue: leavePageFor },
        provideRouter([{ path: 'guarded', component: GuardedPage, canActivate: [signedInOnly] }]),
      ],
    });
    server = TestBed.inject(HttpTestingController);
  });

  afterEach(() => server.verify());

  it('shows the page and the name to a person who is signed in', async () => {
    const harness = await RouterTestingHarness.create();
    const opened = harness.navigateByUrl('/guarded');
    await vi.waitFor(() => server.expectOne('/api/me').flush({ name: 'Ada Lovelace' }));
    await opened;
    expect(harness.routeNativeElement?.textContent).toContain('Signed in as Ada Lovelace');
  });

  it('leads everyone else to the sign-in before the page opens', async () => {
    const harness = await RouterTestingHarness.create();
    const opened = harness.navigateByUrl('/guarded');
    await vi.waitFor(() => server.expectOne('/api/me').flush('', UNAUTHORIZED));
    await opened;
    expect(leavePageFor).toHaveBeenCalledWith('/oauth2/authorization/shop');
    expect(harness.routeNativeElement).toBeNull();
  });

  it('leads to the sign-in when the session ended while a page was open', () => {
    TestBed.inject(HttpClient).get('/api/anything').subscribe({ error: () => undefined });
    server.expectOne('/api/anything').flush('', UNAUTHORIZED);
    expect(leavePageFor).toHaveBeenCalledWith('/oauth2/authorization/shop');
  });
});
