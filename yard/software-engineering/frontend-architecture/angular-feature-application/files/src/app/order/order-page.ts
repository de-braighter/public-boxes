import { Component, inject, signal } from '@angular/core';
import { FormField, FormRoot, form, min, required } from '@angular/forms/signals';
import { ProductCatalog } from '../catalog';
import { OrderGateway, type OrderOutcome } from './order-gateway';

@Component({
  selector: 'app-order-page',
  imports: [FormField, FormRoot],
  templateUrl: './order-page.html',
})
export class OrderPage {
  private readonly orderGateway = inject(OrderGateway);

  protected readonly products = inject(ProductCatalog).products;
  protected readonly outcome = signal<OrderOutcome | undefined>(undefined);
  protected readonly orderForm = form(
    signal({ sku: '', quantity: 1 }),
    (order) => {
      required(order.sku, { message: 'Choose a product.' });
      min(order.quantity, 1, { message: 'Order at least one piece.' });
    },
    {
      submission: {
        action: async (order) => {
          this.outcome.set(undefined);
          this.outcome.set(await this.orderGateway.placeOrder(order().value()));
          return undefined;
        },
      },
    },
  );
}
