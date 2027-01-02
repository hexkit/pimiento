import { randomUUID } from 'node:crypto';

import { type CartItemChoice } from '../models/CartItemChoice.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';

/** Gives the choice a new identifier, so it can be claimed, also when it was claimed before. */
export function buildPendingCartItem(choice: CartItemChoice): PendingCartItem {
  return { ...choice, id: randomUUID() };
}
