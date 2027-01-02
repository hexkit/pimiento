import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../server/pendingCartItemsCookie.ts'), () => ({
  readPendingCartItemsCookie: vitest.fn(),
  writePendingCartItemsCookie: vitest.fn(),
}));

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type PendingCartItem } from '../models/PendingCartItem.ts';
import {
  readPendingCartItemsCookie,
  writePendingCartItemsCookie,
} from '../server/pendingCartItemsCookie.ts';
import { dismissPendingCartItems } from './dismissPendingCartItems.ts';

describe(dismissPendingCartItems, () => {
  describe.each<[string, string[], PendingCartItem[]]>([
    [
      'the identifier of one item',
      [CartFixtures.anyPendingItem.id],
      [CartFixtures.anotherPendingItem],
    ],
    [
      'the identifiers of both items',
      [CartFixtures.anyPendingItem.id, CartFixtures.anotherPendingItem.id],
      [],
    ],
    [
      'an identifier of no item',
      ['c0000000-0000-4000-8000-000000000001'],
      [CartFixtures.anyPendingItem, CartFixtures.anotherPendingItem],
    ],
  ])(
    'having %s',
    (_: string, idsFixture: string[], expectedItems: PendingCartItem[]) => {
      describe('when called, and two items wait', () => {
        beforeAll(async () => {
          const formData: FormData = new FormData();

          for (const id of idsFixture) {
            formData.append('id', id);
          }

          (readPendingCartItemsCookie as Mock).mockResolvedValueOnce([
            CartFixtures.anyPendingItem,
            CartFixtures.anotherPendingItem,
          ]);

          await dismissPendingCartItems(formData);
        });

        afterAll(() => {
          vitest.clearAllMocks();
        });

        it('should keep the others', () => {
          expect(writePendingCartItemsCookie).toHaveBeenCalledExactlyOnceWith(
            expectedItems,
          );
        });
      });
    },
  );
});
