import {
  type Cart,
  type CartItem,
  type CartShippingMethod,
  type CartShippingOption,
} from '@pimiento/backend-http';

import { type DeliveryGroup } from '../models/DeliveryGroup.ts';

/** In the order of the items. One that nothing can send is in no group. */
export function buildDeliveryGroups(
  { items, shippingMethods }: Cart,
  shippingOptions: readonly CartShippingOption[],
): DeliveryGroup[] {
  const shippingProfileIds: ReadonlySet<string> = new Set(
    items.flatMap(({ shippingProfileId }: CartItem): string[] =>
      shippingProfileId === null ? [] : [shippingProfileId],
    ),
  );

  return [...shippingProfileIds].map(
    (shippingProfileId: string): DeliveryGroup => ({
      items: items.filter(
        (item: CartItem): boolean =>
          item.shippingProfileId === shippingProfileId,
      ),
      options: shippingOptions.filter(
        (shippingOption: CartShippingOption): boolean =>
          shippingOption.shippingProfileId === shippingProfileId,
      ),
      shippingProfileId,
      storedOptionId: shippingMethods.find(
        (shippingMethod: CartShippingMethod): boolean =>
          shippingMethod.shippingProfileId === shippingProfileId &&
          shippingMethod.issues.length === 0,
      )?.shippingOptionId,
    }),
  );
}
