import { beforeAll, describe, expect, it } from 'vitest';

import { type ProductStatus } from '@pimiento/backend-http';

import { readProductStatus } from './readProductStatus.ts';

describe(readProductStatus, () => {
  describe.each<[string, unknown, ProductStatus | undefined]>([
    ['a status', 'published', 'published'],
    ['another text', 'sold', undefined],
    ['several values', ['draft'], undefined],
    ['no value', undefined, undefined],
  ])(
    'having %s',
    (_: string, inputFixture: unknown, expected: ProductStatus | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readProductStatus(inputFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
