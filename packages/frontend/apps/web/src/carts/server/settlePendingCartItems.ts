import 'server-only';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { findEarlierFailureCodes } from '../calculations/findEarlierFailureCodes.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { addPendingCartItems } from './addPendingCartItems.ts';
import { readPendingCartItemsCookie } from './pendingCartItemsCookie.ts';

/** Answers the page to show to a shopper who has just signed in, when items wait for them. */
export async function settlePendingCartItems(
  accessToken: string,
  returnPath: string | undefined,
): Promise<string | undefined> {
  const items: PendingCartItem[] = await readPendingCartItemsCookie();

  if (items.length === 0) {
    return undefined;
  }

  const result: HttpApiResult<string> = await addPendingCartItems(
    accessToken,
    items,
    'none',
    findEarlierFailureCodes(returnPath),
  );

  return result.isSuccess ? result.value : undefined;
}
