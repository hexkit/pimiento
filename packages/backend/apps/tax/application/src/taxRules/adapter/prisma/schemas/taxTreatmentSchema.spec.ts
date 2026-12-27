import { beforeAll, describe, expect, it } from 'vitest';

import { buildJsonValue } from '../../../../prisma/adapter/calculations/buildJsonValue.js';
import { TaxFormulaFixtures } from '../../../domain/fixtures/TaxFormulaFixtures.js';
import { TaxTreatmentFixtures } from '../../../domain/fixtures/TaxTreatmentFixtures.js';
import { type TaxTreatment } from '../../../domain/models/TaxTreatment.js';
import { TaxTreatmentType } from '../../../domain/models/TaxTreatmentType.js';
import { taxTreatmentSchema } from './taxTreatmentSchema.js';

describe('the tax treatment schema', () => {
  describe.each<[string, TaxTreatment]>([
    ['a followed item', TaxTreatmentFixtures.withTypeFollowItems],
    ['an untaxed line', TaxTreatmentFixtures.withTypeUntaxed],
    ['a flat percentage', TaxTreatmentFixtures.withTypeTaxed],
    ['an order fee', TaxTreatmentFixtures.withTypeTaxedAndOrderFee],
    [
      'a percentage with brackets',
      {
        formula: TaxFormulaFixtures.withTypePercentageAndBrackets,
        type: TaxTreatmentType.taxed,
      },
    ],
    [
      'an amount per unit',
      {
        formula: TaxFormulaFixtures.withTypeUnit,
        type: TaxTreatmentType.taxed,
      },
    ],
  ])('having the JSON of %s', (_: string, treatmentFixture: TaxTreatment) => {
    describe('when parsed', () => {
      let result: unknown;

      beforeAll(() => {
        result = taxTreatmentSchema.parse(buildJsonValue(treatmentFixture));
      });

      it('should return the treatment', () => {
        expect(result).toStrictEqual(treatmentFixture);
      });
    });
  });

  describe('having the JSON of an unknown treatment', () => {
    describe('when parsed', () => {
      it('should fail', () => {
        expect(taxTreatmentSchema.safeParse({ type: 'free' }).success).toBe(
          false,
        );
      });
    });
  });
});
