import { beforeAll, describe, expect, it } from 'vitest';

import { ResolvedCartFixtures } from '../../application/fixtures/ResolvedCartFixtures.js';
import { CartItemIssue } from '../models/CartItemIssue.js';
import { CartShippingMethodIssue } from '../models/CartShippingMethodIssue.js';
import { type ResolvedCart } from '../models/ResolvedCart.js';
import { type ResolvedCartItem } from '../models/ResolvedCartItem.js';
import { type ResolvedCartShippingMethod } from '../models/ResolvedCartShippingMethod.js';
import { hasCartIssues } from './hasCartIssues.js';

describe(hasCartIssues, () => {
  describe.each<[string, ResolvedCart, boolean]>([
    ['no issues', ResolvedCartFixtures.any, false],
    ['an issue of the cart', ResolvedCartFixtures.withoutItems, true],
    [
      'an issue of an item',
      {
        ...ResolvedCartFixtures.any,
        items: ResolvedCartFixtures.any.items.map(
          (item: ResolvedCartItem): ResolvedCartItem => ({
            ...item,
            issues: [CartItemIssue.priceNotFound],
          }),
        ),
      },
      true,
    ],
    [
      'an issue of a shipping method',
      {
        ...ResolvedCartFixtures.any,
        shippingMethods: ResolvedCartFixtures.any.shippingMethods.map(
          (
            shippingMethod: ResolvedCartShippingMethod,
          ): ResolvedCartShippingMethod => ({
            ...shippingMethod,
            issues: [CartShippingMethodIssue.priceNotFound],
          }),
        ),
      },
      true,
    ],
  ])(
    'having %s',
    (_: string, valueFixture: ResolvedCart, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = hasCartIssues(valueFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
