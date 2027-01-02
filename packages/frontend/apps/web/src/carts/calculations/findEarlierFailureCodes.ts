import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { readCartAdditionFailureCodes } from './readCartAdditionFailureCodes.ts';

/**
 * What the page to return to still has to say when the sign-in shows another
 * one. The other codes are about the item of a page, so that one keeps them.
 */
export function findEarlierFailureCodes(
  returnPath: string | undefined,
): CartAdditionFailureCode[] {
  const query: string | undefined = returnPath?.split('?')[1];

  return readCartAdditionFailureCodes(
    new URLSearchParams(query).getAll('addition'),
  ).filter(
    (code: CartAdditionFailureCode): boolean =>
      code === 'item-no-longer-waiting',
  );
}
