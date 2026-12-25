import { type ProductType as HttpProductType } from '@pimiento/backend-http';
import { type ProductType } from '@pimiento/backend-product-grpc';

export function buildHttpProductType(
  productType: ProductType | undefined,
): HttpProductType {
  if (productType === undefined) {
    throw new Error('The product type service answered without a product type');
  }

  return {
    id: productType.id,
    storeId: productType.storeId,
    value: productType.value,
  };
}
