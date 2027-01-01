import { beforeAll, describe, expect, it } from 'vitest';

import { type GeoZoneInclusionFilter } from '@pimiento/backend-fulfillment-grpc';

import { type DeliveryAddress } from '../../../domain/models/DeliveryAddress.js';
import { buildGeoZoneInclusionFilter } from './buildGeoZoneInclusionFilter.js';

describe(buildGeoZoneInclusionFilter, () => {
  describe.each<[string, DeliveryAddress, GeoZoneInclusionFilter]>([
    [
      'an address without a province code',
      {
        city: 'Gibraltar',
        countryCode: 'GI',
        postalCode: 'GX11 1AA',
        provinceCode: null,
      },
      { filter: { $case: 'country', country: { countryCode: 'GI' } } },
    ],
    [
      'an address without a postal code',
      {
        city: 'Madrid',
        countryCode: 'ES',
        postalCode: null,
        provinceCode: 'M',
      },
      {
        filter: {
          $case: 'city',
          city: { city: 'Madrid', countryCode: 'ES', provinceCode: 'M' },
        },
      },
    ],
    [
      'an address with a postal code',
      {
        city: 'Madrid',
        countryCode: 'ES',
        postalCode: '28013',
        provinceCode: 'M',
      },
      {
        filter: {
          $case: 'zip',
          zip: {
            city: 'Madrid',
            countryCode: 'ES',
            provinceCode: 'M',
            zip: '28013',
          },
        },
      },
    ],
  ])(
    'having %s',
    (
      _: string,
      addressFixture: DeliveryAddress,
      expected: GeoZoneInclusionFilter,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGeoZoneInclusionFilter(addressFixture);
        });

        it('should return the most specific filter', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
