import 'server-only';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { buildCartHref } from '../calculations/buildCartHref.ts';
import { buildPendingCartItemHref } from '../calculations/buildPendingCartItemHref.ts';
import { findCartAdditionFailureCode } from '../calculations/findCartAdditionFailureCode.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { type PendingCartItemSettlement } from '../models/PendingCartItemSettlement.ts';
import { addPendingCartItem } from './addPendingCartItem.ts';
import { isProductGone } from './isProductGone.ts';
import { writePendingCartItemsCookie } from './pendingCartItemsCookie.ts';

/**
 * Adds the items one after another until one needs the shopper, and keeps the
 * others waiting. Answers the page to show. The agreement is for the first item.
 */
export async function addPendingCartItems(
  accessToken: string,
  [item, ...laterItems]: readonly PendingCartItem[],
  agreement: CartCountryAgreement,
  earlierFailureCodes: readonly CartAdditionFailureCode[] = [],
): Promise<HttpApiResult<string>> {
  if (item === undefined) {
    await writePendingCartItemsCookie([]);

    return { isSuccess: true, value: buildCartHref(earlierFailureCodes) };
  }

  const { keptItem, result }: PendingCartItemSettlement =
    await addPendingCartItem(accessToken, item, agreement);

  if (result.isSuccess && result.value.status === 'added') {
    return addPendingCartItems(
      accessToken,
      laterItems,
      'none',
      earlierFailureCodes,
    );
  }

  if (result.isSuccess && result.value.status === 'already-claimed') {
    return addPendingCartItems(accessToken, laterItems, 'none', [
      'item-no-longer-waiting',
    ]);
  }

  const waitingItems: PendingCartItem[] =
    keptItem === undefined ? laterItems : [keptItem, ...laterItems];

  if (!result.isSuccess && result.code === 'authentication-required') {
    await writePendingCartItemsCookie(waitingItems);

    return result;
  }

  const isGone: boolean = await isProductGone(item);

  await writePendingCartItemsCookie(isGone ? laterItems : waitingItems);

  return {
    isSuccess: true,
    value: buildPendingCartItemHref({
      earlierFailureCodes,
      failureCode: findCartAdditionFailureCode(result),
      isProductGone: isGone,
      pendingCartItem: item,
    }),
  };
}
