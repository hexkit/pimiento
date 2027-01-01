import { beforeAll, describe, expect, it } from 'vitest';

import { sumItemQuantities } from './sumItemQuantities.js';

interface ItemFixture {
  id: string;
  productVariantId: string;
  quantity: number;
}

describe(sumItemQuantities, () => {
  describe.each<[string, ItemFixture[], ItemFixture[]]>([
    ['no items', [], []],
    [
      'two entries of the same product variant, one in upper case',
      [
        { id: '1', productVariantId: 'AB', quantity: 2 },
        { id: '2', productVariantId: 'cd', quantity: 1 },
        { id: '3', productVariantId: 'ab', quantity: 3 },
      ],
      [
        { id: '1', productVariantId: 'ab', quantity: 5 },
        { id: '2', productVariantId: 'cd', quantity: 1 },
      ],
    ],
  ])(
    'having %s',
    (_: string, itemsFixture: ItemFixture[], expected: ItemFixture[]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = sumItemQuantities(itemsFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
