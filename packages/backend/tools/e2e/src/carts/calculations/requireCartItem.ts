import { type Cart, type CartItem } from '@pimiento/backend-http';

export function requireCartItem(
  cart: Cart,
  productVariantId: string,
): CartItem {
  const cartItem: CartItem | undefined = cart.items.find(
    (item: CartItem): boolean => item.productVariantId === productVariantId,
  );

  if (cartItem === undefined) {
    throw new Error(
      `The cart ${cart.id} has no item with the product variant ${productVariantId}`,
    );
  }

  return cartItem;
}
