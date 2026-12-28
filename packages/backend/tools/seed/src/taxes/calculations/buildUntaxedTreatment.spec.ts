import { beforeAll, describe, expect, it } from 'vitest';

import { UntaxedCategory } from '@pimiento/backend-tax-grpc';

import { buildUntaxedTreatment } from './buildUntaxedTreatment.js';

describe(buildUntaxedTreatment, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildUntaxedTreatment(
        UntaxedCategory.UNTAXED_CATEGORY_EXPORT,
        'Export',
        'VATEX-EU-G',
      );
    });

    it('should return the untaxed treatment', () => {
      expect(result).toStrictEqual({
        treatment: {
          $case: 'untaxed',
          untaxed: {
            category: UntaxedCategory.UNTAXED_CATEGORY_EXPORT,
            reason: 'Export',
            reasonCode: 'VATEX-EU-G',
          },
        },
      });
    });
  });
});
