import { type CatalogProduct } from '../../../productCatalog/domain/models/CatalogProduct.js';
import { type CatalogProductVariant } from '../../../productCatalog/domain/models/CatalogProductVariant.js';
import { type Cart } from '../models/Cart.js';
import { type CartItem } from '../models/CartItem.js';
import { CartItemIssue } from '../models/CartItemIssue.js';
import { type CartResolutionContext } from '../models/CartResolutionContext.js';
import { type CartShippingMethod } from '../models/CartShippingMethod.js';
import { type MoneyAmount } from '../models/MoneyAmount.js';
import { type ResolvedCartItem } from '../models/ResolvedCartItem.js';
import { calculateItemSubtotal } from './calculateItemSubtotal.js';
import { findLowestPrice } from './findLowestPrice.js';

/** Shows only what the item kept when it was added. */
function resolveUnavailableItem(
  item: CartItem,
  issue: CartItemIssue,
): ResolvedCartItem {
  return {
    ...item,
    issues: [issue],
    shippingProfileId: null,
    sku: null,
    subtotal: null,
    taxClassId: null,
    unitPrice: null,
  };
}

function findIssues(
  cart: Cart,
  context: CartResolutionContext,
  shippingProfileId: string | null,
  unitPrice: MoneyAmount | null,
): CartItemIssue[] {
  const issues: CartItemIssue[] = [];

  if (context.currency !== null && unitPrice === null) {
    issues.push(CartItemIssue.priceNotFound);
  }

  if (shippingProfileId === null) {
    issues.push(CartItemIssue.shippingProfileNotFound);
  } else if (
    !cart.shippingMethods.some(
      (shippingMethod: CartShippingMethod): boolean =>
        shippingMethod.shippingProfileId === shippingProfileId,
    )
  ) {
    issues.push(CartItemIssue.shippingMethodMissing);
  }

  return issues;
}

export function resolveCartItem(
  cart: Cart,
  item: CartItem,
  context: CartResolutionContext,
): ResolvedCartItem {
  const productVariant: CatalogProductVariant | undefined =
    context.catalogItems.productVariantById.get(item.productVariantId);
  const product: CatalogProduct | undefined =
    productVariant === undefined
      ? undefined
      : context.catalogItems.productById.get(productVariant.productId);

  if (productVariant?.storeId !== cart.storeId || product === undefined) {
    return resolveUnavailableItem(item, CartItemIssue.productVariantNotFound);
  }

  if (!product.isPublished) {
    return resolveUnavailableItem(item, CartItemIssue.productNotPublished);
  }

  const unitPrice: MoneyAmount | null =
    context.currency === null
      ? null
      : findLowestPrice(
          context.pricesByPriceSetId.get(productVariant.priceSetId) ?? [],
          context.currency.code,
        );

  return {
    id: item.id,
    issues: findIssues(cart, context, product.shippingProfileId, unitPrice),
    productId: product.id,
    productTitle: product.title,
    productVariantId: productVariant.id,
    quantity: item.quantity,
    shippingProfileId: product.shippingProfileId,
    sku: productVariant.sku,
    subtotal: calculateItemSubtotal(unitPrice, item.quantity, context.currency),
    taxClassId: product.taxClassId,
    thumbnail: productVariant.thumbnail ?? product.thumbnail,
    unitPrice,
    variantTitle: productVariant.title,
  };
}
