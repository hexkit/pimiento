import { ProductStatus } from '@pimiento/backend-product-application';
import { type ProductStatus as ProductStatusMessage } from '@pimiento/backend-product-grpc';

import { PRODUCT_STATUS_MESSAGES } from '../data/productStatusMessages.js';

export function readProductStatus(
  message: ProductStatusMessage,
): ProductStatus | undefined {
  return Object.values(ProductStatus).find(
    (status: ProductStatus): boolean =>
      PRODUCT_STATUS_MESSAGES[status] === message,
  );
}
