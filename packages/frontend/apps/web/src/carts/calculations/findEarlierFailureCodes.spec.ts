import { beforeAll, describe, expect, it } from 'vitest';

import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { findEarlierFailureCodes } from './findEarlierFailureCodes.ts';

describe(findEarlierFailureCodes, () => {
  describe.each<[string, string | undefined, CartAdditionFailureCode[]]>([
    ['no path', undefined, []],
    ['a path without a query', '/cart', []],
    [
      'an item that no longer waits',
      '/cart?addition=item-no-longer-waiting&page=2',
      ['item-no-longer-waiting'],
    ],
    [
      'a failure of the item of a page',
      '/cart?addition=product-variant-not-found',
      [],
    ],
  ])(
    'having %s',
    (
      _: string,
      returnPathFixture: string | undefined,
      expectedResult: CartAdditionFailureCode[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findEarlierFailureCodes(returnPathFixture);
        });

        it('should return what another page still has to say', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
