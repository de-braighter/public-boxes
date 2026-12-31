import { httpResource } from '@angular/common/http';
import { Service } from '@angular/core';
import { zListProductsResponse, type ListProductsData } from '../contract';

const PRODUCTS_URL: ListProductsData['url'] = '/api/products';

@Service()
export class ProductCatalog {
  readonly products = httpResource(() => PRODUCTS_URL, {
    parse: (answer) => zListProductsResponse.parse(answer),
  });
}
