import { z } from 'zod';

import { MAXIMUM_PENDING_CART_ITEMS } from '../models/cartLimits.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { cartItemChoiceSchema } from './cartItemChoiceSchema.ts';

export const pendingCartItemsSchema: z.ZodType<PendingCartItem[]> = z
  .array(cartItemChoiceSchema.and(z.object({ id: z.uuid() })))
  .max(MAXIMUM_PENDING_CART_ITEMS);
