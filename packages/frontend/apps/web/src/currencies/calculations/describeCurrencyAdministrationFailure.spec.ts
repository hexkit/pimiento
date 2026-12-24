import { beforeAll, describe, expect, it } from 'vitest';

import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeCurrencyAdministrationFailure } from './describeCurrencyAdministrationFailure.ts';

describe(describeCurrencyAdministrationFailure, () => {
  describe.each<[HttpApiFailureCode, string]>([
    ['currency-not-found', 'That currency no longer exists.'],
    ['forbidden', 'Only admins can manage currencies.'],
    [
      'invalid-request',
      'Use a code of 1 to 32 lowercase letters, a name of up to 128 characters and symbols of up to 16.',
    ],
    ['currency-in-use', describeHttpApiFailure('currency-in-use')],
  ])(
    'having code "%s"',
    (codeFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeCurrencyAdministrationFailure(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
