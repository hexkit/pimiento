import { beforeAll, describe, expect, it } from 'vitest';

import { type CheckoutStep } from '../models/CheckoutStep.ts';
import { buildCheckoutHref } from './buildCheckoutHref.ts';

describe(buildCheckoutHref, () => {
  describe.each<[string, string, CheckoutStep | undefined, string]>([
    ['no step', 'cart-id', undefined, '/cart/cart-id/checkout'],
    ['a step', 'cart-id', 'address', '/cart/cart-id/checkout?step=address'],
    [
      'an identifier with a slash',
      '../account',
      undefined,
      '/cart/..%2Faccount/checkout',
    ],
  ])(
    'having %s',
    (
      _: string,
      cartIdFixture: string,
      stepFixture: CheckoutStep | undefined,
      expectedResult: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildCheckoutHref(cartIdFixture, stepFixture);
        });

        it('should return the path', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
