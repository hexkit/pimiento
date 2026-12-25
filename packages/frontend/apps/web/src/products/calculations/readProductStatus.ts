import { type ProductStatus } from '@pimiento/backend-http';

import { productStatusChoices } from '../data/productStatusChoices.ts';

export function readProductStatus(value: unknown): ProductStatus | undefined {
  return productStatusChoices.find(
    (choice: { value: ProductStatus }): boolean => choice.value === value,
  )?.value;
}
