'use server';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { LOGIN_PATH } from '../../sessions/data/loginPath.ts';
import { callWithSessionToken } from '../../sessions/server/callWithSessionToken.ts';
import { deleteEndedSessionCookie } from '../../sessions/server/deleteEndedSessionCookie.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { buildCartHref } from '../calculations/buildCartHref.ts';
import { buildChosenProductHref } from '../calculations/buildChosenProductHref.ts';
import { readCartCountryAgreement } from '../calculations/readCartCountryAgreement.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { addPendingCartItems } from '../server/addPendingCartItems.ts';
import { readPendingCartItemsCookie } from '../server/pendingCartItemsCookie.ts';

/**
 * Adds the item that the shopper accepts, and then the others that wait.
 * Answers the page to show. Next.js drops a redirect when the address changes
 * while the action runs, such as by the choice of another variant.
 */
export async function acceptPendingCartItem(
  formData: FormData,
): Promise<string> {
  const acceptedId: string = readFormText(formData, 'id');
  const items: PendingCartItem[] = await readPendingCartItemsCookie();
  const acceptedItem: PendingCartItem | undefined = items.find(
    ({ id }: PendingCartItem): boolean => id === acceptedId,
  );

  if (acceptedItem === undefined) {
    return buildCartHref(['item-no-longer-waiting']);
  }

  const result: HttpApiResult<string> = await callWithSessionToken(
    async (accessToken: string): Promise<HttpApiResult<string>> =>
      addPendingCartItems(
        accessToken,
        [
          acceptedItem,
          ...items.filter(
            ({ id }: PendingCartItem): boolean => id !== acceptedId,
          ),
        ],
        readCartCountryAgreement(formData),
      ),
  );

  if (!result.isSuccess && result.code === 'authentication-required') {
    await deleteEndedSessionCookie();

    return LOGIN_PATH;
  }

  return result.isSuccess
    ? result.value
    : buildChosenProductHref(acceptedItem, [result.code]);
}
