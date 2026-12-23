import { beforeAll, describe, expect, it } from 'vitest';

import { type HttpApiFailureCode } from '../../http/models/HttpApiResult.ts';
import { describeFulfillmentAdministrationFailure } from './describeFulfillmentAdministrationFailure.ts';
import { describeGeoZoneAdditionFailure } from './describeGeoZoneAdditionFailure.ts';

describe(describeGeoZoneAdditionFailure, () => {
  describe.each<[HttpApiFailureCode, string]>([
    [
      'invalid-request',
      'Choose a country, at least one region when the area needs one, a city of 1 to 128 characters and postal codes of up to 16 characters, at most 50 areas at a time.',
    ],
    [
      'service-zone-not-found',
      describeFulfillmentAdministrationFailure('service-zone-not-found'),
    ],
    ['unreachable', describeFulfillmentAdministrationFailure('unreachable')],
  ])(
    'having code "%s"',
    (codeFixture: HttpApiFailureCode, expected: string) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = describeGeoZoneAdditionFailure(codeFixture);
        });

        it('should return the message', () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
