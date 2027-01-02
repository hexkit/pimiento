import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./pendingCartItemsCookie.ts'), () => ({
  readPendingCartItemsCookie: vitest.fn(),
  writePendingCartItemsCookie: vitest.fn(),
}));

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import { forgetPendingCartItemsOfVariant } from './forgetPendingCartItemsOfVariant.ts';
import {
  readPendingCartItemsCookie,
  writePendingCartItemsCookie,
} from './pendingCartItemsCookie.ts';

describe(forgetPendingCartItemsOfVariant, () => {
  describe.each<[string, PendingCartItem[], PendingCartItem[][][]]>([
    [
      'an item of the variant and another one wait',
      [CartFixtures.anyPendingItem, CartFixtures.anotherPendingItem],
      [[[CartFixtures.anotherPendingItem]]],
    ],
    [
      'only an item of another variant waits',
      [CartFixtures.anotherPendingItem],
      [],
    ],
    ['no item waits', [], []],
  ])(
    'when called, and %s',
    (
      _: string,
      itemsFixture: PendingCartItem[],
      expectedWrites: PendingCartItem[][][],
    ) => {
      beforeAll(async () => {
        (
          readPendingCartItemsCookie as Mock<typeof readPendingCartItemsCookie>
        ).mockResolvedValueOnce(itemsFixture);

        await forgetPendingCartItemsOfVariant(
          CartFixtures.anyPendingItem.productVariantId,
        );
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should write the cookie only to take the item out', () => {
        expect((writePendingCartItemsCookie as Mock).mock.calls).toStrictEqual(
          expectedWrites,
        );
      });
    },
  );
});
