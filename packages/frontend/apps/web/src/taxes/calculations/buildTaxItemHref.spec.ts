import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { buildTaxItemHref } from './buildTaxItemHref.ts';

describe(buildTaxItemHref, () => {
  describe.each<[string, TaxItemKind, string]>([
    ['a tax', 'tax', '/admin/stores/store-id/taxes/an%20id'],
    [
      'a tax requirement',
      'taxRequirement',
      '/admin/stores/store-id/taxes/requirements/an%20id',
    ],
    ['a tax zone', 'taxZone', '/admin/stores/store-id/taxes/zones/an%20id'],
  ])('having %s', (_: string, inputFixture: TaxItemKind, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildTaxItemHref('store-id', inputFixture, 'an id');
      });

      it('should return the page of the item', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
