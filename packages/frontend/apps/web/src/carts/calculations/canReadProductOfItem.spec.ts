import { beforeAll, describe, expect, it } from 'vitest';

import { type CartItemIssue } from '@pimiento/backend-http';

import { CartFixtures } from '../fixtures/CartFixtures.ts';
import { canReadProductOfItem } from './canReadProductOfItem.ts';

describe(canReadProductOfItem, () => {
  describe.each<[string, CartItemIssue[], boolean]>([
    ['no issue', [], true],
    ['an issue that keeps the product', ['price-not-found'], true],
    ['a product that is not published', ['product-not-published'], false],
    [
      'a deleted variant',
      ['shipping-method-missing', 'product-variant-not-found'],
      false,
    ],
  ])(
    'having %s',
    (_: string, issuesFixture: CartItemIssue[], expectedResult: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = canReadProductOfItem({
            ...CartFixtures.anyItem,
            issues: issuesFixture,
          });
        });

        it('should return whether the product has a page', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
