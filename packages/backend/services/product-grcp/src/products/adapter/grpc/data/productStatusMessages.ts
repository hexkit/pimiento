import { ProductStatus } from '@pimiento/backend-product-application';
import { ProductStatus as ProductStatusMessage } from '@pimiento/backend-product-grpc';

export const PRODUCT_STATUS_MESSAGES: Readonly<
  Record<ProductStatus, ProductStatusMessage>
> = {
  [ProductStatus.draft]: ProductStatusMessage.PRODUCT_STATUS_DRAFT,
  [ProductStatus.proposed]: ProductStatusMessage.PRODUCT_STATUS_PROPOSED,
  [ProductStatus.published]: ProductStatusMessage.PRODUCT_STATUS_PUBLISHED,
  [ProductStatus.rejected]: ProductStatusMessage.PRODUCT_STATUS_REJECTED,
};
