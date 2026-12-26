import { beforeAll, describe, expect, it } from 'vitest';

import { buildProvinceGeoZones } from './buildProvinceGeoZones.js';

describe(buildProvinceGeoZones, () => {
  describe('having a country code and province codes', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildProvinceGeoZones('US', ['CA', 'NY']);
      });

      it('should return one province geo zone per code', () => {
        expect(result).toStrictEqual([
          {
            zone: {
              $case: 'province',
              province: { countryCode: 'US', provinceCode: 'CA' },
            },
          },
          {
            zone: {
              $case: 'province',
              province: { countryCode: 'US', provinceCode: 'NY' },
            },
          },
        ]);
      });
    });
  });
});
