import { beforeAll, describe, expect, it } from 'vitest';

import { buildJsonValue } from '../../../../prisma/adapter/calculations/buildJsonValue.js';
import { TaxConditionFixtures } from '../../../domain/fixtures/TaxConditionFixtures.js';
import { TaxAttributeTestType } from '../../../domain/models/TaxAttributeTestType.js';
import { type TaxCondition } from '../../../domain/models/TaxCondition.js';
import { taxConditionsSchema } from './taxConditionsSchema.js';

describe('the tax conditions schema', () => {
  describe('having the JSON of every type of condition and test', () => {
    describe('when parsed', () => {
      let conditionsFixture: TaxCondition[];
      let result: unknown;

      beforeAll(() => {
        conditionsFixture = [
          TaxConditionFixtures.withTypeAttribute,
          {
            ...TaxConditionFixtures.withTypeAttribute,
            test: { flag: true, type: TaxAttributeTestType.flag },
          },
          {
            ...TaxConditionFixtures.withTypeAttribute,
            test: {
              range: { from: { decimals: 1, value: 5n }, to: null },
              type: TaxAttributeTestType.number,
            },
          },
          {
            ...TaxConditionFixtures.withTypeAttribute,
            test: {
              isNegated: true,
              type: TaxAttributeTestType.text,
              values: ['recargo'],
            },
          },
          TaxConditionFixtures.withTypeBuyerKind,
          TaxConditionFixtures.withTypeOrderAmount,
          TaxConditionFixtures.withTypePlace,
          TaxConditionFixtures.withTypeSamePlace,
          TaxConditionFixtures.withTypeSupplyKind,
        ];

        result = taxConditionsSchema.parse(buildJsonValue(conditionsFixture));
      });

      it('should return the conditions', () => {
        expect(result).toStrictEqual(conditionsFixture);
      });
    });
  });

  describe('having the JSON of an unknown type of condition', () => {
    describe('when parsed', () => {
      it('should fail', () => {
        expect(
          taxConditionsSchema.safeParse([{ type: 'weather' }]).success,
        ).toBe(false);
      });
    });
  });
});
