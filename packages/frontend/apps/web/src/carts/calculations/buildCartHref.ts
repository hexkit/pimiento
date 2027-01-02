import { CART_PATH } from '../data/cartPath.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';

const FIRST_PAGE: number = 1;

export function buildCartHref(
  failureCodes: readonly CartAdditionFailureCode[],
  page: number = FIRST_PAGE,
): string {
  const query: URLSearchParams = new URLSearchParams(
    failureCodes.map((code: CartAdditionFailureCode): [string, string] => [
      'addition',
      code,
    ]),
  );

  if (page !== FIRST_PAGE) {
    query.set('page', page.toString());
  }

  return query.size === 0 ? CART_PATH : `${CART_PATH}?${query.toString()}`;
}
