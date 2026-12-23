import { beforeAll, describe, expect, it } from 'vitest';

import { type GeoZoneCreation } from '@pimiento/backend-http';

import { type GeoZoneDraft } from '../models/GeoZoneDraft.ts';
import { buildGeoZoneCreations } from './buildGeoZoneCreations.ts';

describe(buildGeoZoneCreations, () => {
  describe.each<[string, GeoZoneDraft, GeoZoneCreation[]]>([
    [
      'a country draft',
      {
        city: 'Madrid',
        countryCode: 'ES',
        coverage: 'country',
        provinceCodes: ['M'],
        zips: ['28013'],
      },
      [{ countryCode: 'ES', type: 'country' }],
    ],
    [
      'a province draft with several provinces',
      {
        city: '',
        countryCode: 'ES',
        coverage: 'province',
        provinceCodes: ['M', 'B'],
        zips: [],
      },
      [
        { countryCode: 'ES', provinceCode: 'M', type: 'province' },
        { countryCode: 'ES', provinceCode: 'B', type: 'province' },
      ],
    ],
    [
      'a province draft with no provinces',
      {
        city: '',
        countryCode: 'ES',
        coverage: 'province',
        provinceCodes: [],
        zips: [],
      },
      [],
    ],
    [
      'a city draft',
      {
        city: 'Madrid',
        countryCode: 'ES',
        coverage: 'city',
        provinceCodes: ['M'],
        zips: [],
      },
      [{ city: 'Madrid', countryCode: 'ES', provinceCode: 'M', type: 'city' }],
    ],
    [
      'a city draft with no provinces',
      {
        city: 'Madrid',
        countryCode: 'ES',
        coverage: 'city',
        provinceCodes: [],
        zips: [],
      },
      [],
    ],
    [
      'a zip draft with several zips',
      {
        city: 'Madrid',
        countryCode: 'ES',
        coverage: 'zip',
        provinceCodes: ['M'],
        zips: ['28013', '28014'],
      },
      [
        {
          city: 'Madrid',
          countryCode: 'ES',
          provinceCode: 'M',
          type: 'zip',
          zip: '28013',
        },
        {
          city: 'Madrid',
          countryCode: 'ES',
          provinceCode: 'M',
          type: 'zip',
          zip: '28014',
        },
      ],
    ],
    [
      'a zip draft with no provinces',
      {
        city: 'Madrid',
        countryCode: 'ES',
        coverage: 'zip',
        provinceCodes: [],
        zips: ['28013'],
      },
      [],
    ],
  ])(
    'having %s',
    (_: string, draftFixture: GeoZoneDraft, expected: GeoZoneCreation[]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildGeoZoneCreations(draftFixture);
        });

        it('should return the geo zone creations', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
