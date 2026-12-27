import { z } from 'zod';

import { decimalSchema } from '../../../../decimals/adapter/prisma/schemas/decimalSchema.js';
import { TaxBracketMode } from '../../../domain/models/TaxBracketMode.js';
import { type TaxFormula } from '../../../domain/models/TaxFormula.js';
import { TaxFormulaType } from '../../../domain/models/TaxFormulaType.js';
import { type TaxRate } from '../../../domain/models/TaxRate.js';
import { TaxRateType } from '../../../domain/models/TaxRateType.js';
import { type TaxTreatment } from '../../../domain/models/TaxTreatment.js';
import { TaxTreatmentType } from '../../../domain/models/TaxTreatmentType.js';
import { UntaxedCategory } from '../../../domain/models/UntaxedCategory.js';

const taxRateSchema: z.ZodType<TaxRate> = z.discriminatedUnion('type', [
  z.object({
    brackets: z.array(z.object({ from: decimalSchema, rate: decimalSchema })),
    currencyCode: z.string(),
    mode: z.enum(TaxBracketMode),
    type: z.literal(TaxRateType.brackets),
  }),
  z.object({
    rate: decimalSchema,
    type: z.literal(TaxRateType.flat),
  }),
]);

const taxFormulaSchema: z.ZodType<TaxFormula> = z.discriminatedUnion('type', [
  z.object({
    amount: decimalSchema,
    currencyCode: z.string(),
    type: z.literal(TaxFormulaType.orderFee),
  }),
  z.object({
    baseMultiplier: decimalSchema.nullable(),
    deductionAttributeKey: z.string().nullable(),
    rate: taxRateSchema,
    rateIncludesItself: z.boolean(),
    type: z.literal(TaxFormulaType.percentage),
  }),
  z.object({
    amount: decimalSchema,
    currencyCode: z.string(),
    type: z.literal(TaxFormulaType.unit),
    unitsAttributeKey: z.string().nullable(),
  }),
]);

export const taxTreatmentSchema: z.ZodType<TaxTreatment> = z.discriminatedUnion(
  'type',
  [
    z.object({ type: z.literal(TaxTreatmentType.followItems) }),
    z.object({
      formula: taxFormulaSchema,
      type: z.literal(TaxTreatmentType.taxed),
    }),
    z.object({
      category: z.enum(UntaxedCategory),
      reason: z.string().nullable(),
      reasonCode: z.string().nullable(),
      type: z.literal(TaxTreatmentType.untaxed),
    }),
  ],
);
