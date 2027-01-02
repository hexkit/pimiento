import { beforeAll, describe, expect, it } from 'vitest';

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { type CartItemChoice } from '../models/CartItemChoice.ts';
import { buildPendingCartItem } from './buildPendingCartItem.ts';

const UUID_PATTERN: RegExp = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

describe(buildPendingCartItem, () => {
  describe.each<[string, CartItemChoice]>([
    ['a choice', CartFixtures.anyChoice],
    ['an item that has an identifier', CartFixtures.anyPendingItem],
  ])('having %s', (_: string, choiceFixture: CartItemChoice) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildPendingCartItem(choiceFixture);
      });

      it('should return the choice with a new identifier', () => {
        expect(result).toStrictEqual({
          ...CartFixtures.anyChoice,
          id: expect.stringMatching(UUID_PATTERN),
        });
        expect(result).not.toStrictEqual(CartFixtures.anyPendingItem);
      });
    });
  });
});
