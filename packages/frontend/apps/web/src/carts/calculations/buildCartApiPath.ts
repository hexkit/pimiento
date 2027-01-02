import { CARTS_API_PATH } from '../data/cartsApiPath.ts';

export function buildCartApiPath(cartId: string): string {
  return `${CARTS_API_PATH}/${encodeURIComponent(cartId)}`;
}
