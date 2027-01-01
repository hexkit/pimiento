import { beforeAll, describe, expect, it } from 'vitest';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeFulfillmentAdministrationFailure } from './describeFulfillmentAdministrationFailure.ts';
import { describeStockLocationFormFailure } from './describeStockLocationFormFailure.ts';

describe(describeStockLocationFormFailure, () => {
  describe.each<[HttpApiFailureCode, string]>([
    [
      'invalid-request',
      'Use a name of 1 to 128 characters and an address with a street, a country and, if the country has regions, a region.',
    ],
    [
      'stock-location-not-found',
      describeFulfillmentAdministrationFailure('stock-location-not-found'),
    ],
  ])(
    'having code "%s"',
    (codeFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeStockLocationFormFailure(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
