import { beforeAll, describe, expect, it } from 'vitest';

import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { readCartAdditionFailureCodes } from './readCartAdditionFailureCodes.ts';

describe(readCartAdditionFailureCodes, () => {
  describe.each<
    [string, string | string[] | undefined, CartAdditionFailureCode[]]
  >([
    ['no value', undefined, []],
    ['a code of the storefront', 'addition-in-doubt', ['addition-in-doubt']],
    ['a code of the HTTP client', 'unreachable', ['unreachable']],
    ['a code of the API', 'cart-limit-reached', ['cart-limit-reached']],
    ['an unknown code', 'anything', ['internal-error']],
    [
      'several codes, one of them twice',
      [
        'item-no-longer-waiting',
        'cart-limit-reached',
        'item-no-longer-waiting',
      ],
      ['item-no-longer-waiting', 'cart-limit-reached'],
    ],
  ])(
    'having %s',
    (
      _: string,
      valueFixture: string | string[] | undefined,
      expectedResult: CartAdditionFailureCode[],
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readCartAdditionFailureCodes(valueFixture);
        });

        it('should return each code once', () => {
          expect(result).toStrictEqual(expectedResult);
        });
      });
    },
  );
});
