import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';

export interface OrderRequest {
  readonly sku: string;
  readonly quantity: number;
}

export type OrderOutcome =
  | { readonly status: 'placed' }
  | { readonly status: 'refused'; readonly reason: string };

/** Reads the member "detail" of a problem document (RFC 9457). */
function reasonOf(response: HttpErrorResponse): string {
  const body: unknown = response.error;
  const detail = typeof body === 'object' && body !== null && 'detail' in body ? body.detail : undefined;
  return typeof detail === 'string' ? detail : 'The order could not be placed. Please try again.';
}

@Service()
export class OrderGateway {
  private readonly http = inject(HttpClient);

  async placeOrder(request: OrderRequest): Promise<OrderOutcome> {
    try {
      await firstValueFrom(this.http.post('/api/orders', request));
      return { status: 'placed' };
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        return { status: 'refused', reason: reasonOf(error) };
      }
      throw error;
    }
  }
}
