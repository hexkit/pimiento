import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { buildTaxItemsApiPath } from './buildTaxItemsApiPath.ts';

describe(buildTaxItemsApiPath, () => {
  describe.each<[string, TaxItemKind, string]>([
    ['a tax', 'tax', '/v1/stores/a%20store/taxes'],
    [
      'a tax requirement',
      'taxRequirement',
      '/v1/stores/a%20store/tax-requirements',
    ],
    ['a tax zone', 'taxZone', '/v1/stores/a%20store/tax-zones'],
  ])('having %s', (_: string, inputFixture: TaxItemKind, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxItemsApiPath('a store', inputFixture);
      });

      it('should return the path', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
