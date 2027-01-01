import { beforeAll, describe, expect, it } from 'vitest';

import { describeHttpApiFailure } from '../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeFulfillmentAdministrationFailure } from './describeFulfillmentAdministrationFailure.ts';

describe(describeFulfillmentAdministrationFailure, () => {
  describe.each<[HttpApiFailureCode, string]>([
    [
      'forbidden',
      'Only admins and managers of this store can manage its fulfillment sets, stock locations, shipping profiles and shipping options.',
    ],
    ['fulfillment-set-not-found', 'That fulfillment set no longer exists.'],
    ['geo-zone-not-found', 'That area is no longer in this service zone.'],
    ['invalid-request', 'Use a name of 1 to 128 characters.'],
    ['service-zone-not-found', 'That service zone no longer exists.'],
    ['shipping-option-not-found', 'That shipping option no longer exists.'],
    ['shipping-profile-not-found', 'That shipping profile no longer exists.'],
    [
      'stock-location-in-use',
      'Fulfillment sets still use that stock location. Choose another one for them first.',
    ],
    ['stock-location-not-found', 'That stock location no longer exists.'],
    ['store-not-found', 'That store no longer exists.'],
    ['unreachable', describeHttpApiFailure('unreachable')],
  ])(
    'having code "%s"',
    (codeFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeFulfillmentAdministrationFailure(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
