export interface Product {
  readonly sku: string;
  readonly title: string;
  readonly price: number;
}

function isProduct(candidate: unknown): candidate is Product {
  return (
    typeof candidate === 'object' &&
    candidate !== null &&
    'sku' in candidate &&
    typeof candidate.sku === 'string' &&
    'title' in candidate &&
    typeof candidate.title === 'string' &&
    'price' in candidate &&
    typeof candidate.price === 'number'
  );
}

/** Checks an answer of the server where it enters the application. */
export function parseProducts(answer: unknown): readonly Product[] {
  if (Array.isArray(answer) && answer.every(isProduct)) {
    return answer;
  }
  throw new Error('The server answered something else than a list of products.');
}
