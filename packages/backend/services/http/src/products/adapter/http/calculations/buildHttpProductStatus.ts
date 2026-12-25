import { type ProductStatus as HttpProductStatus } from '@pimiento/backend-http';
import { ProductStatus } from '@pimiento/backend-product-grpc';

export function buildHttpProductStatus(
  status: ProductStatus,
): HttpProductStatus {
  switch (status) {
    case ProductStatus.PRODUCT_STATUS_DRAFT:
      return 'draft';
    case ProductStatus.PRODUCT_STATUS_PROPOSED:
      return 'proposed';
    case ProductStatus.PRODUCT_STATUS_PUBLISHED:
      return 'published';
    case ProductStatus.PRODUCT_STATUS_REJECTED:
      return 'rejected';
    case ProductStatus.PRODUCT_STATUS_UNSPECIFIED:
    case ProductStatus.UNRECOGNIZED:
      throw new Error(
        `The product service answered with the product status ${status}`,
      );
  }
}
