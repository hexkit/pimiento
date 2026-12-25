import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductStatus } from '@pimiento/backend-http';

import { describeProductStatus } from './describeProductStatus.ts';

describe(describeProductStatus, () => {
  describe.each<[string, ProductStatus, string]>([
    ['draft', 'draft', 'Draft'],
    ['proposed', 'proposed', 'Proposed'],
    ['published', 'published', 'Published'],
    ['rejected', 'rejected', 'Rejected'],
  ])(
    'having %s',
    (_: string, inputFixture: ProductStatus, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeProductStatus(inputFixture);
        });

        it('should return the label', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
