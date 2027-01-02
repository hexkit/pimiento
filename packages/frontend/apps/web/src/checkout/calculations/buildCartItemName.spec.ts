import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { buildCartItemName } from './buildCartItemName.ts';

describe(buildCartItemName, () => {
  describe.each<[string, string, string]>([
    ['a variant with a title of its own', 'M / Red', 'Linen shirt, M / Red'],
    ['a variant with the title of the product', 'Linen shirt', 'Linen shirt'],
  ])(
    'having %s',
    (_: string, variantTitleFixture: string, expectedResult: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildCartItemName({
            ...CartFixtures.anyItem,
            productTitle: 'Linen shirt',
            variantTitle: variantTitleFixture,
          });
        });

        it('should return the name', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
