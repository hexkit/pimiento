import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxTreatment } from '@pimiento/backend-http';

import { TaxTreatmentFixtures } from '../fixtures/TaxTreatmentFixtures.ts';
import { describeTaxTreatment } from './describeTaxTreatment.ts';

describe(describeTaxTreatment, () => {
  describe.each<[string, TaxTreatment, string]>([
    ['a percentage', TaxTreatmentFixtures.percentage, '5.2%'],
    [
      'a percentage of part of the price',
      TaxTreatmentFixtures.percentageOfPart,
      '21% (on 50% of the price, after subtracting “purchase_cost”)',
    ],
    [
      'brackets',
      TaxTreatmentFixtures.brackets,
      '0% from 0 EUR, 4% from 110.00 EUR',
    ],
    [
      'an amount for each unit',
      TaxTreatmentFixtures.unit,
      '0.05 EUR for each unit',
    ],
    [
      'an amount for each unit of a detail',
      TaxTreatmentFixtures.unitWithAttribute,
      '0.05 EUR for each unit of “alcohol_litres”',
    ],
    ['a fixed fee', TaxTreatmentFixtures.orderFee, '0.31 EUR'],
    ['no tax', TaxTreatmentFixtures.untaxedWithoutReason, 'No tax (exempt)'],
    [
      'the same as the items',
      TaxTreatmentFixtures.followItems,
      'The same tax as the items delivered',
    ],
  ])('having %s', (_: string, inputFixture: TaxTreatment, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = describeTaxTreatment(inputFixture);
      });

      it('should describe the treatment', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
