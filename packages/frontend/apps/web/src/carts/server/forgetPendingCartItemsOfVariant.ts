import 'server-only';

import { type PendingCartItem } from '../models/PendingCartItem.ts';
import {
  readPendingCartItemsCookie,
  writePendingCartItemsCookie,
} from './pendingCartItemsCookie.ts';

export async function forgetPendingCartItemsOfVariant(
  forgottenProductVariantId: string,
): Promise<void> {
  const items: PendingCartItem[] = await readPendingCartItemsCookie();
  const keptItems: PendingCartItem[] = items.filter(
    ({ productVariantId }: PendingCartItem): boolean =>
      productVariantId !== forgottenProductVariantId,
  );

  if (keptItems.length < items.length) {
    await writePendingCartItemsCookie(keptItems);
  }
}
