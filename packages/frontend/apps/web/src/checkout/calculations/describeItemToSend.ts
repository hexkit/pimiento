import { type CartItem } from '@pimiento/backend-http';

import { buildCartItemName } from './buildCartItemName.ts';

export function describeItemToSend(item: CartItem): string {
  return `${item.quantity.toString()} × ${buildCartItemName(item)}`;
}
