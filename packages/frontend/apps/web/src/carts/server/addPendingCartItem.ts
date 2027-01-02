import 'server-only';

import {
  type HttpApiFailureCode,
  type HttpApiResult,
} from '../../http/models/HttpApiResult.ts';
import { buildPendingCartItem } from '../calculations/buildPendingCartItem.ts';
import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';
import { type CartCountryAgreement } from '../models/CartCountryAgreement.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { type PendingCartItemSettlement } from '../models/PendingCartItemSettlement.ts';
import { addItemToCart } from './addItemToCart.ts';
import { claimPendingCartItem } from './claimPendingCartItem.ts';

const CODES_THAT_ARE_NOT_FINAL: readonly HttpApiFailureCode[] = [
  'authentication-required',
  'cart-country-changed',
];

export async function addPendingCartItem(
  accessToken: string,
  pendingCartItem: PendingCartItem,
  agreement: CartCountryAgreement,
): Promise<PendingCartItemSettlement> {
  const claim: { isHeld: boolean } = { isHeld: false };
  const result: HttpApiResult<CartAdditionOutcome> = await addItemToCart(
    accessToken,
    {
      agreement,
      choice: pendingCartItem,
      claim: async (): Promise<HttpApiResult<boolean>> => {
        const claimResult: HttpApiResult<boolean> = await claimPendingCartItem(
          pendingCartItem.id,
        );

        claim.isHeld = claimResult.isSuccess && claimResult.value;

        return claimResult;
      },
    },
  );

  if (!isStillWaiting(claim.isHeld, result)) {
    return { keptItem: undefined, result };
  }

  return {
    keptItem: claim.isHeld
      ? buildPendingCartItem(pendingCartItem)
      : pendingCartItem,
    result,
  };
}

function isStillWaiting(
  isClaimHeld: boolean,
  result: HttpApiResult<CartAdditionOutcome>,
): boolean {
  return result.isSuccess
    ? result.value.status === 'question'
    : !isClaimHeld || CODES_THAT_ARE_NOT_FINAL.includes(result.code);
}
