import { beforeAll, describe, expect, it } from 'vitest';

import { buildStockLocationHref } from './buildStockLocationHref.ts';

describe(buildStockLocationHref, () => {
  describe.each<[string, string, string, string]>([
    [
      'plain identifiers',
      '0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f',
      '1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70',
      '/admin/stores/0b7d6c1e-8f2a-4e3b-9c5d-1a2b3c4d5e6f/stock-locations/1c8e7d2f-9a3b-4f4c-8d6e-2b3c4d5e6f70',
    ],
    [
      'identifiers with reserved characters',
      '../users',
      'a/b?c',
      '/admin/stores/..%2Fusers/stock-locations/a%2Fb%3Fc',
    ],
  ])(
    'having %s',
    (
      _: string,
      storeIdFixture: string,
      stockLocationIdFixture: string,
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildStockLocationHref(
            storeIdFixture,
            stockLocationIdFixture,
          );
        });

        it('should return the stock location path', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
