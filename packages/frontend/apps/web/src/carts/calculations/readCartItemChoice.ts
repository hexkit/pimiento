import { type z } from 'zod';

import { readFormText } from '../../users/calculations/readFormText.ts';
import { cartItemChoiceSchema } from '../data/cartItemChoiceSchema.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';

export function readCartItemChoice(
  formData: FormData,
): CartItemChoice | undefined {
  const result: z.ZodSafeParseResult<CartItemChoice> =
    cartItemChoiceSchema.safeParse({
      countryCode: readFormText(formData, 'countryCode'),
      productId: readFormText(formData, 'productId'),
      productVariantId: readFormText(formData, 'productVariantId'),
      quantity: Number(readFormText(formData, 'quantity')),
      storeId: readFormText(formData, 'storeId'),
    });

  return result.data;
}
