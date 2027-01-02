import { z } from 'zod';

import { isCountryCode } from '../../countries/calculations/isCountryCode.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';
import {
  MAXIMUM_ITEM_QUANTITY,
  MINIMUM_ITEM_QUANTITY,
} from '../models/cartLimits.ts';

export const cartItemChoiceSchema: z.ZodType<CartItemChoice> = z.object({
  countryCode: z.string().refine(isCountryCode),
  productId: z.uuid(),
  productVariantId: z.uuid(),
  quantity: z.int().min(MINIMUM_ITEM_QUANTITY).max(MAXIMUM_ITEM_QUANTITY),
  storeId: z.uuid(),
});
