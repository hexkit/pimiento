import { beforeAll, describe, expect, it } from 'vitest';

import { type CartChangeFailureCode } from '../models/CartChangeFailureCode.ts';
import { describeCartChangeFailure } from './describeCartChangeFailure.ts';

describe(describeCartChangeFailure, () => {
  describe.each<[CartChangeFailureCode, string]>([
    [
      'address-removal-not-confirmed',
      'Confirm that the shipping address will be removed.',
    ],
    ['cart-not-found', 'We could not find that cart.'],
  ])(
    'having %s',
    (codeFixture: CartChangeFailureCode, expectedResult: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeCartChangeFailure(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expectedResult);
        });
      });
    },
  );
});
