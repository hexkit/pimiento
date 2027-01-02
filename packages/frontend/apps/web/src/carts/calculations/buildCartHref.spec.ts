import { beforeAll, describe, expect, it } from 'vitest';

import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { buildCartHref } from './buildCartHref.ts';

describe(buildCartHref, () => {
  describe.each<
    [string, CartAdditionFailureCode[], number | undefined, string]
  >([
    ['no failures', [], undefined, '/cart'],
    ['the first page', [], 1, '/cart'],
    ['another page', [], 2, '/cart?page=2'],
    [
      'a failure and another page',
      ['item-no-longer-waiting'],
      2,
      '/cart?addition=item-no-longer-waiting&page=2',
    ],
    [
      'two failures',
      ['item-no-longer-waiting', 'product-variant-not-found'],
      undefined,
      '/cart?addition=item-no-longer-waiting&addition=product-variant-not-found',
    ],
  ])(
    'having %s',
    (
      _: string,
      failureCodesFixture: CartAdditionFailureCode[],
      pageFixture: number | undefined,
      expectedResult: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildCartHref(failureCodesFixture, pageFixture);
        });

        it('should return the address of the cart page', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
