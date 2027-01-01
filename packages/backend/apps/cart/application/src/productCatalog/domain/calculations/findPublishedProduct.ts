import { type CatalogItems } from '../models/CatalogItems.js';
import { type CatalogProduct } from '../models/CatalogProduct.js';

/** The product of the product variant, if shoppers can see it. */
export function findPublishedProduct(
  { productById, productVariantById }: CatalogItems,
  productVariantId: string,
): CatalogProduct | undefined {
  const productId: string | undefined =
    productVariantById.get(productVariantId)?.productId;
  const product: CatalogProduct | undefined =
    productId === undefined ? undefined : productById.get(productId);

  return product?.isPublished === true ? product : undefined;
}
