import { beforeAll, describe, expect, it } from 'vitest';

import { buildPriceRegionsApiPath } from './buildPriceRegionsApiPath.ts';

describe(buildPriceRegionsApiPath, () => {
  describe.each<[string, string, string]>([
    ['a plain store id', 'store', '/v1/stores/store/price-regions'],
    [
      'a store id with reserved characters',
      '../users',
      '/v1/stores/..%2Fusers/price-regions',
    ],
  ])('having %s', (_: string, storeIdFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildPriceRegionsApiPath(storeIdFixture);
      });

      it('should return the path', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
