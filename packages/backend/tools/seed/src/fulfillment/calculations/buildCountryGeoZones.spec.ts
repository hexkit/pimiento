import { beforeAll, describe, expect, it } from 'vitest';

import { buildCountryGeoZones } from './buildCountryGeoZones.js';

describe(buildCountryGeoZones, () => {
  describe('having country codes', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildCountryGeoZones(['ES', 'PT']);
      });

      it('should return one country geo zone per code', () => {
        expect(result).toStrictEqual([
          { zone: { $case: 'country', country: { countryCode: 'ES' } } },
          { zone: { $case: 'country', country: { countryCode: 'PT' } } },
        ]);
      });
    });
  });
});
