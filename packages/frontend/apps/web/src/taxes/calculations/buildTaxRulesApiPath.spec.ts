import { beforeAll, describe, expect, it } from 'vitest';

import { buildTaxRulesApiPath } from './buildTaxRulesApiPath.ts';

describe(buildTaxRulesApiPath, () => {
  describe.each<[string, string, string]>([
    ['a tax id', 'a tax', '/v1/stores/store-id/taxes/a%20tax/tax-rules'],
  ])('having %s', (_: string, inputFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxRulesApiPath('store-id', inputFixture);
      });

      it('should return the path', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
