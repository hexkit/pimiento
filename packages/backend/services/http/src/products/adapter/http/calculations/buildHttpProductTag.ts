import { type ProductTag as HttpProductTag } from '@pimiento/backend-http';
import { type ProductTag } from '@pimiento/backend-product-grpc';

export function buildHttpProductTag(
  productTag: ProductTag | undefined,
): HttpProductTag {
  if (productTag === undefined) {
    throw new Error('The product tag service answered without a product tag');
  }

  return {
    id: productTag.id,
    storeId: productTag.storeId,
    value: productTag.value,
  };
}
