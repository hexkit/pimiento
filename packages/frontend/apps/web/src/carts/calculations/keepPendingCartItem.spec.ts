import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { keepPendingCartItem } from './keepPendingCartItem.ts';

const KEPT_ITEM_FIXTURE: PendingCartItem = {
  ...CartFixtures.anyPendingItem,
  id: 'b3000000-0000-4000-8000-000000000003',
  quantity: 5,
};

describe(keepPendingCartItem, () => {
  describe.each<[string, PendingCartItem[], PendingCartItem[]]>([
    ['no items', [], [KEPT_ITEM_FIXTURE]],
    [
      'an item of another variant',
      [CartFixtures.anotherPendingItem],
      [CartFixtures.anotherPendingItem, KEPT_ITEM_FIXTURE],
    ],
    [
      'an item of the same variant',
      [CartFixtures.anyPendingItem, CartFixtures.anotherPendingItem],
      [CartFixtures.anotherPendingItem, KEPT_ITEM_FIXTURE],
    ],
  ])(
    'having %s',
    (
      _: string,
      itemsFixture: PendingCartItem[],
      expectedResult: PendingCartItem[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = keepPendingCartItem(itemsFixture, KEPT_ITEM_FIXTURE);
        });

        it('should keep the last choice of each variant', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
