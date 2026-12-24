import { beforeAll, describe, expect, it } from 'vitest';

import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describePriceRegionAdministrationFailure } from './describePriceRegionAdministrationFailure.ts';

describe(describePriceRegionAdministrationFailure, () => {
  describe.each<[HttpApiFailureCode, string]>([
    ['currency-not-found', 'That currency no longer exists.'],
    [
      'forbidden',
      'Only admins and managers of this store can manage its price regions.',
    ],
    [
      'invalid-request',
      'Use a name of 1 to 128 characters, and choose a currency and at least one country.',
    ],
    [
      'price-region-country-already-used',
      'Another price region of this store already has one of those countries.',
    ],
    ['price-region-not-found', 'That price region no longer exists.'],
    ['store-not-found', 'That store no longer exists.'],
    ['service-unavailable', describeHttpApiFailure('service-unavailable')],
  ])(
    'having code "%s"',
    (codeFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describePriceRegionAdministrationFailure(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
