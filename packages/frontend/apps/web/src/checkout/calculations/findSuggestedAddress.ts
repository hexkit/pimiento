import { type Cart, type CartAddress } from '@pimiento/backend-http';

/** The carts are the newest first. */
export function findSuggestedAddress(
  carts: readonly Cart[],
  countryCode: string,
): CartAddress | undefined {
  return (
    carts.find(
      ({ shippingAddress }: Cart): boolean =>
        shippingAddress?.countryCode === countryCode,
    )?.shippingAddress ?? undefined
  );
}
