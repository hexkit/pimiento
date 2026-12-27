import { beforeAll, describe, expect, it } from 'vitest';

import {
  type AppliedTaxTreatment,
  AppliedTaxTreatmentType,
  TaxTreatmentType,
  UntaxedCategory,
} from '@pimiento/backend-tax-application';
import { UntaxedCategory as UntaxedCategoryMessage } from '@pimiento/backend-tax-grpc';

import { buildAppliedTaxTreatmentMessage } from './buildAppliedTaxTreatmentMessage.js';

describe(buildAppliedTaxTreatmentMessage, () => {
  describe.each<[string, AppliedTaxTreatment, unknown]>([
    ['a fixed amount', { type: AppliedTaxTreatmentType.fixed }, undefined],
    [
      'a rate',
      { rate: { decimals: 2, value: 21n }, type: AppliedTaxTreatmentType.rate },
      { $case: 'rate', rate: { decimals: 2, value: 21n } },
    ],
    [
      'no tax',
      {
        type: AppliedTaxTreatmentType.untaxed,
        untaxed: {
          category: UntaxedCategory.exempt,
          reason: null,
          reasonCode: null,
          type: TaxTreatmentType.untaxed,
        },
      },
      {
        $case: 'untaxed',
        untaxed: {
          category: UntaxedCategoryMessage.UNTAXED_CATEGORY_EXEMPT,
          reason: undefined,
          reasonCode: undefined,
        },
      },
    ],
  ])(
    'having %s',
    (_: string, treatmentFixture: AppliedTaxTreatment, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildAppliedTaxTreatmentMessage(treatmentFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
