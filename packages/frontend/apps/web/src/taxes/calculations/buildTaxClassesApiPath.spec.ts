import { beforeAll, describe, expect, it } from 'vitest';

import { buildTaxClassesApiPath } from './buildTaxClassesApiPath.ts';

describe(buildTaxClassesApiPath, () => {
  describe.each<[string, string, string]>([
    ['a plain store id', 'store', '/v1/stores/store/tax-classes'],
    [
      'a store id with reserved characters',
      '../users',
      '/v1/stores/..%2Fusers/tax-classes',
    ],
  ])('having %s', (_: string, storeIdFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxClassesApiPath(storeIdFixture);
      });

      it('should return the path', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
