import { beforeAll, describe, expect, it } from 'vitest';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { type CartAdditionFailureCode } from '../models/CartAdditionFailureCode.ts';
import { type CartAdditionOutcome } from '../models/CartAdditionOutcome.ts';
import { findCartAdditionFailureCode } from './findCartAdditionFailureCode.ts';

describe(findCartAdditionFailureCode, () => {
  describe.each<
    [
      string,
      HttpApiResult<CartAdditionOutcome>,
      CartAdditionFailureCode | undefined,
    ]
  >([
    [
      'a failure of the API',
      { code: 'product-variant-not-found', isSuccess: false },
      'product-variant-not-found',
    ],
    [
      'an addition in doubt',
      {
        isSuccess: true,
        value: { failureCode: 'addition-in-doubt', status: 'failed' },
      },
      'addition-in-doubt',
    ],
    [
      'a question',
      {
        isSuccess: true,
        value: {
          question: { cartCountryCode: 'US', isShippingAddressRemoved: false },
          status: 'question',
        },
      },
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      resultFixture: HttpApiResult<CartAdditionOutcome>,
      expectedResult: CartAdditionFailureCode | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findCartAdditionFailureCode(resultFixture);
        });

        it('should return the code, if it failed', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
