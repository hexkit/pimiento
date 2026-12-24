import { beforeAll, describe, expect, it } from 'vitest';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeFulfillmentAdministrationFailure } from './describeFulfillmentAdministrationFailure.ts';
import { describeShippingOptionFormFailure } from './describeShippingOptionFormFailure.ts';

describe(describeShippingOptionFormFailure, () => {
  describe.each<[HttpApiFailureCode, string]>([
    ['currency-not-found', 'One of those currencies no longer exists.'],
    [
      'invalid-request',
      'Use a name of 1 to 128 characters, and amounts such as 10.50 with up to 8 decimals.',
    ],
    [
      'service-zone-not-found',
      describeFulfillmentAdministrationFailure('service-zone-not-found'),
    ],
  ])(
    'having code "%s"',
    (codeFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeShippingOptionFormFailure(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
