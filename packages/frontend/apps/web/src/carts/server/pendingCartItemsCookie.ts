import 'server-only';

import { cookies } from 'next/headers';

import { pendingCartItemsSchema } from '../data/pendingCartItemsSchema.ts';
import { PENDING_CART_ITEMS_LIFE_SECONDS } from '../models/cartLimits.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';

const PENDING_CART_ITEMS_COOKIE_NAME: string = 'pimiento_pending_cart_items';

export async function deletePendingCartItemsCookie(): Promise<void> {
  (await cookies()).delete(PENDING_CART_ITEMS_COOKIE_NAME);
}

export async function readPendingCartItemsCookie(): Promise<PendingCartItem[]> {
  const value: string | undefined = (await cookies()).get(
    PENDING_CART_ITEMS_COOKIE_NAME,
  )?.value;

  return value === undefined
    ? []
    : (pendingCartItemsSchema.safeParse(parseJson(value)).data ?? []);
}

export async function writePendingCartItemsCookie(
  items: readonly PendingCartItem[],
): Promise<void> {
  if (items.length === 0) {
    await deletePendingCartItemsCookie();

    return;
  }

  (await cookies()).set(PENDING_CART_ITEMS_COOKIE_NAME, JSON.stringify(items), {
    httpOnly: true,
    maxAge: PENDING_CART_ITEMS_LIFE_SECONDS,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
}

function parseJson(text: string): unknown {
  try {
    const value: unknown = JSON.parse(text);

    return value;
  } catch (_error: unknown) {
    return undefined;
  }
}
