import { HttpClient, HttpErrorResponse, HttpStatusCode } from '@angular/common/http';
import { Service, inject, signal } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { LEAVE_PAGE_FOR } from './leave-page';

/** The backend starts the sign-in here and sends the browser to the identity provider. */
const SIGN_IN_URL = '/oauth2/authorization/shop';
const SIGN_OUT_URL = '/logout';
export const SIGNED_IN_PERSON_URL = '/api/me';

export interface SignedInPerson {
  readonly name: string;
}

/** Knows who is signed in. It never sees a token: the browser holds a session cookie that no script can read. */
@Service()
export class Identity {
  private readonly http = inject(HttpClient);
  private readonly leavePageFor = inject(LEAVE_PAGE_FOR);
  private readonly readPerson = signal<SignedInPerson | undefined>(undefined);

  readonly person = this.readPerson.asReadonly();

  async refresh(): Promise<SignedInPerson | undefined> {
    this.readPerson.set(await this.fetchPerson());
    return this.readPerson();
  }

  signIn(): void {
    this.leavePageFor(SIGN_IN_URL);
  }

  /** The backend ends its session and names the address where the identity provider ends its own. */
  async signOut(): Promise<void> {
    const answer = await firstValueFrom(this.http.post(SIGN_OUT_URL, null, { observe: 'response' }));
    this.leavePageFor(answer.headers.get('Location') ?? '/');
  }

  private async fetchPerson(): Promise<SignedInPerson | undefined> {
    try {
      return await firstValueFrom(this.http.get<SignedInPerson>(SIGNED_IN_PERSON_URL));
    } catch (error) {
      if (error instanceof HttpErrorResponse && error.status === HttpStatusCode.Unauthorized) return undefined;
      throw error;
    }
  }
}
