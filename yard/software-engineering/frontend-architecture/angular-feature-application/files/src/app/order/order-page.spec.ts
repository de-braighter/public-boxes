import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { OrderPage } from '.';

const LOOM = { sku: 'LOOM-1', title: 'Table loom', price: 249 };

describe('OrderPage', () => {
  let fixture: ComponentFixture<OrderPage>;
  let server: HttpTestingController;
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    fixture = TestBed.createComponent(OrderPage);
    server = TestBed.inject(HttpTestingController);
    page = fixture.nativeElement;
    TestBed.tick();
  });

  afterEach(() => server.verify());

  async function showProducts(): Promise<void> {
    server.expectOne('/api/products').flush([LOOM]);
    await fixture.whenStable();
  }

  async function chooseLoomAndSubmit(): Promise<void> {
    const select = page.querySelector('select')!;
    select.value = LOOM.sku;
    select.dispatchEvent(new Event('input', { bubbles: true }));
    select.dispatchEvent(new Event('change', { bubbles: true }));
    page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await Promise.resolve();
  }

  it('sends the chosen product and confirms the order', async () => {
    await showProducts();
    await chooseLoomAndSubmit();
    const call = server.expectOne('/api/orders');
    expect(call.request.body).toEqual({ sku: 'LOOM-1', quantity: 1 });
    call.flush({}, { status: 201, statusText: 'Created' });
    await fixture.whenStable();
    expect(page.textContent).toContain('Your order was placed.');
  });

  it('shows the reason when the server refuses the order', async () => {
    await showProducts();
    await chooseLoomAndSubmit();
    const problem = { title: 'Unknown product', status: 422, detail: 'The catalog holds no such product.' };
    server.expectOne('/api/orders').flush(problem, { status: 422, statusText: 'Unprocessable' });
    await fixture.whenStable();
    expect(page.querySelector('[role=alert]')?.textContent).toContain(problem.detail);
  });

  it('sends nothing and names the missing product', async () => {
    await showProducts();
    page.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(page.querySelector('#sku-error')?.textContent).toContain('Choose a product.');
  });

  it('offers another try when the products do not load', async () => {
    server.expectOne('/api/products').flush('', { status: 503, statusText: 'Unavailable' });
    await fixture.whenStable();
    expect(page.querySelector('[role=alert]')?.textContent).toContain('could not be loaded');
  });
});
