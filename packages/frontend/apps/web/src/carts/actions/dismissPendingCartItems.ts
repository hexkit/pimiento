'use server';

import { type PendingCartItem } from '../models/PendingCartItem.ts';
import {
  readPendingCartItemsCookie,
  writePendingCartItemsCookie,
} from '../server/pendingCartItemsCookie.ts';

export async function dismissPendingCartItems(
  formData: FormData,
): Promise<void> {
  const dismissedIds: FormDataEntryValue[] = formData.getAll('id');
  const items: PendingCartItem[] = await readPendingCartItemsCookie();

  await writePendingCartItemsCookie(
    items.filter(
      ({ id }: PendingCartItem): boolean => !dismissedIds.includes(id),
    ),
  );
}
