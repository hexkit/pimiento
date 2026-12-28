import { beforeAll, describe, expect, it } from 'vitest';

import { TaxAttributeSubject } from '@pimiento/backend-tax-grpc';

import { buildLineAttributeCondition } from './buildLineAttributeCondition.js';

describe(buildLineAttributeCondition, () => {
  describe('when called', () => {
    let result: unknown;

    beforeAll(() => {
      result = buildLineAttributeCondition('fuel', {
        $case: 'present',
        present: true,
      });
    });

    it('should return a condition on the line', () => {
      expect(result).toStrictEqual({
        condition: {
          $case: 'attribute',
          attribute: {
            key: 'fuel',
            subject: TaxAttributeSubject.TAX_ATTRIBUTE_SUBJECT_LINE,
            test: { $case: 'present', present: true },
          },
        },
      });
    });
  });
});
