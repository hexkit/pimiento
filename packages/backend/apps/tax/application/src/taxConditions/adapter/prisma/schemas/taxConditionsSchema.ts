import { z } from 'zod';

import { decimalSchema } from '../../../../decimals/adapter/prisma/schemas/decimalSchema.js';
import { TaxAttributeSubject } from '../../../domain/models/TaxAttributeSubject.js';
import { type TaxAttributeTest } from '../../../domain/models/TaxAttributeTest.js';
import { TaxAttributeTestType } from '../../../domain/models/TaxAttributeTestType.js';
import { TaxBuyerKind } from '../../../domain/models/TaxBuyerKind.js';
import { type TaxCondition } from '../../../domain/models/TaxCondition.js';
import { TaxConditionType } from '../../../domain/models/TaxConditionType.js';
import { type TaxNumberRange } from '../../../domain/models/TaxNumberRange.js';
import { TaxPlace } from '../../../domain/models/TaxPlace.js';
import { TaxPlaceLevel } from '../../../domain/models/TaxPlaceLevel.js';
import { TaxSupplyKind } from '../../../domain/models/TaxSupplyKind.js';

const taxNumberRangeSchema: z.ZodType<TaxNumberRange> = z.object({
  from: decimalSchema.nullable(),
  to: decimalSchema.nullable(),
});

const taxAttributeTestSchema: z.ZodType<TaxAttributeTest> =
  z.discriminatedUnion('type', [
    z.object({
      flag: z.boolean(),
      type: z.literal(TaxAttributeTestType.flag),
    }),
    z.object({
      range: taxNumberRangeSchema,
      type: z.literal(TaxAttributeTestType.number),
    }),
    z.object({
      isPresent: z.boolean(),
      type: z.literal(TaxAttributeTestType.presence),
    }),
    z.object({
      isNegated: z.boolean(),
      type: z.literal(TaxAttributeTestType.text),
      values: z.array(z.string()),
    }),
  ]);

const taxConditionSchema: z.ZodType<TaxCondition> = z.discriminatedUnion(
  'type',
  [
    z.object({
      key: z.string(),
      subject: z.enum(TaxAttributeSubject),
      test: taxAttributeTestSchema,
      type: z.literal(TaxConditionType.attribute),
    }),
    z.object({
      buyerKind: z.enum(TaxBuyerKind),
      type: z.literal(TaxConditionType.buyerKind),
    }),
    z.object({
      currencyCode: z.string(),
      range: taxNumberRangeSchema,
      type: z.literal(TaxConditionType.orderAmount),
    }),
    z.object({
      isNegated: z.boolean(),
      place: z.enum(TaxPlace),
      taxZoneIds: z.array(z.string()),
      type: z.literal(TaxConditionType.place),
    }),
    z.object({
      firstPlace: z.enum(TaxPlace),
      isNegated: z.boolean(),
      level: z.enum(TaxPlaceLevel),
      secondPlace: z.enum(TaxPlace),
      type: z.literal(TaxConditionType.samePlace),
    }),
    z.object({
      supplyKinds: z.array(z.enum(TaxSupplyKind)),
      type: z.literal(TaxConditionType.supplyKind),
    }),
  ],
);

export const taxConditionsSchema: z.ZodType<TaxCondition[]> =
  z.array(taxConditionSchema);
