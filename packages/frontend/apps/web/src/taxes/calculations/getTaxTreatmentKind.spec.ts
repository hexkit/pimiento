import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxTreatment } from '@pimiento/backend-http';

import { TaxTreatmentFixtures } from '../fixtures/TaxTreatmentFixtures.ts';
import { type TaxTreatmentKind } from '../models/TaxTreatmentKind.ts';
import { getTaxTreatmentKind } from './getTaxTreatmentKind.ts';

describe(getTaxTreatmentKind, () => {
  describe.each<[string, TaxTreatment, TaxTreatmentKind]>([
    ['a percentage', TaxTreatmentFixtures.percentage, 'percentage'],
    ['brackets', TaxTreatmentFixtures.brackets, 'brackets'],
    ['an amount for each unit', TaxTreatmentFixtures.unit, 'unit'],
    ['a fixed fee', TaxTreatmentFixtures.orderFee, 'order-fee'],
    ['no tax', TaxTreatmentFixtures.untaxed, 'untaxed'],
    ['the same as the items', TaxTreatmentFixtures.followItems, 'follow-items'],
  ])(
    'having %s',
    (_: string, inputFixture: TaxTreatment, expected: TaxTreatmentKind) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = getTaxTreatmentKind(inputFixture);
        });

        it('should return the kind', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
