import {
  type Cart,
  type CartItem,
  type CartShippingMethod,
} from '@pimiento/backend-http';

export function isDeliveryChosen(cart: Cart): boolean {
  return (
    cart.items.every(
      ({ issues }: CartItem): boolean =>
        !issues.includes('shipping-method-missing'),
    ) &&
    cart.shippingMethods.every(
      ({ issues }: CartShippingMethod): boolean => issues.length === 0,
    )
  );
}
