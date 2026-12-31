import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Service, inject } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { zProblem, type PlaceOrderData } from '../contract';

const ORDERS_URL: PlaceOrderData['url'] = '/api/orders';
const UNKNOWN_REASON = 'The order could not be placed. Please try again.';

export type OrderOutcome =
  | { readonly status: 'placed' }
  | { readonly status: 'refused'; readonly reason: string };

function reasonOf(response: HttpErrorResponse): string {
  const problem = zProblem.safeParse(response.error);
  return problem.data?.detail ?? UNKNOWN_REASON;
}

@Service()
export class OrderGateway {
  private readonly http = inject(HttpClient);

  async placeOrder(request: PlaceOrderData['body']): Promise<OrderOutcome> {
    try {
      await firstValueFrom(this.http.post(ORDERS_URL, request));
      return { status: 'placed' };
    } catch (error) {
      if (error instanceof HttpErrorResponse) {
        return { status: 'refused', reason: reasonOf(error) };
      }
      throw error;
    }
  }
}
