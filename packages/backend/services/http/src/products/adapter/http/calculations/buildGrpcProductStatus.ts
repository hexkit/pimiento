import { type ProductStatus as HttpProductStatus } from '@pimiento/backend-http';
import { ProductStatus } from '@pimiento/backend-product-grpc';

const GRPC_STATUS_BY_HTTP_STATUS: Readonly<
  Record<HttpProductStatus, ProductStatus>
> = {
  draft: ProductStatus.PRODUCT_STATUS_DRAFT,
  proposed: ProductStatus.PRODUCT_STATUS_PROPOSED,
  published: ProductStatus.PRODUCT_STATUS_PUBLISHED,
  rejected: ProductStatus.PRODUCT_STATUS_REJECTED,
};

export function buildGrpcProductStatus(
  status: HttpProductStatus,
): ProductStatus {
  return GRPC_STATUS_BY_HTTP_STATUS[status];
}
