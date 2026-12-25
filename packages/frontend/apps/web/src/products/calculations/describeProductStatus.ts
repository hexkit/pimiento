import { type ProductStatus } from '@pimiento/backend-http';

import { productStatusChoices } from '../data/productStatusChoices.ts';

export function describeProductStatus(status: ProductStatus): string {
  return (
    productStatusChoices.find(
      (choice: { value: ProductStatus }): boolean => choice.value === status,
    )?.label ?? status
  );
}
