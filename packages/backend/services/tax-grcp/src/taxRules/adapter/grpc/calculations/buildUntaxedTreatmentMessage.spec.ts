import { beforeAll, describe, expect, it } from 'vitest';

import {
  TaxTreatmentType,
  UntaxedCategory,
  type UntaxedTreatment,
} from '@pimiento/backend-tax-application';
import { UntaxedCategory as UntaxedCategoryMessage } from '@pimiento/backend-tax-grpc';

import { buildUntaxedTreatmentMessage } from './buildUntaxedTreatmentMessage.js';

describe(buildUntaxedTreatmentMessage, () => {
  describe.each<[string, UntaxedTreatment, unknown]>([
    [
      'no reason',
      {
        category: UntaxedCategory.export,
        reason: null,
        reasonCode: null,
        type: TaxTreatmentType.untaxed,
      },
      {
        category: UntaxedCategoryMessage.UNTAXED_CATEGORY_EXPORT,
        reason: undefined,
        reasonCode: undefined,
      },
    ],
  ])(
    'having %s',
    (_: string, untaxedFixture: UntaxedTreatment, expected: unknown) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildUntaxedTreatmentMessage(untaxedFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
