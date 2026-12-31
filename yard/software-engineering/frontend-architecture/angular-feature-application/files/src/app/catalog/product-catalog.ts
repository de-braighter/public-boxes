import { httpResource } from '@angular/common/http';
import { Service } from '@angular/core';
import { parseProducts } from './product';

@Service()
export class ProductCatalog {
  readonly products = httpResource(() => '/api/products', { parse: parseProducts });
}
