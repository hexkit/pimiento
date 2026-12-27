import { z } from 'zod';

import { type Decimal } from '../../../domain/models/Decimal.js';

export const decimalSchema: z.ZodType<Decimal> = z.object({
  decimals: z.int(),
  value: z.string().transform((value: string): bigint => BigInt(value)),
});
