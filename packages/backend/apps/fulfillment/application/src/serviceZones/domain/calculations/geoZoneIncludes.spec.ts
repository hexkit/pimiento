import { beforeAll, describe, expect, it } from 'vitest';

import { type CityGeoZone } from '../models/CityGeoZone.js';
import { type CityGeoZoneInclusionFilter } from '../models/CityGeoZoneInclusionFilter.js';
import { type CountryGeoZone } from '../models/CountryGeoZone.js';
import { type CountryGeoZoneInclusionFilter } from '../models/CountryGeoZoneInclusionFilter.js';
import { type GeoZone } from '../models/GeoZone.js';
import { type GeoZoneInclusionFilter } from '../models/GeoZoneInclusionFilter.js';
import { GeoZoneType } from '../models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../models/ProvinceGeoCode.js';
import { type ProvinceGeoCodeInclusionFilter } from '../models/ProvinceGeoCodeInclusionFilter.js';
import { type ServiceZone } from '../models/ServiceZone.js';
import { type ZipGeoZone } from '../models/ZipGeoZone.js';
import { type ZipGeoZoneInclusionFilter } from '../models/ZipGeoZoneInclusionFilter.js';
import { geoZoneIncludes } from './geoZoneIncludes.js';

describe(geoZoneIncludes, () => {
  let spain: CountryGeoZone;
  let madridProvince: ProvinceGeoCode;
  let madrid: CityGeoZone;
  let sol: ZipGeoZone;
  let spainFilter: CountryGeoZoneInclusionFilter;
  let madridProvinceFilter: ProvinceGeoCodeInclusionFilter;
  let barcelonaProvinceFilter: ProvinceGeoCodeInclusionFilter;
  let madridFilter: CityGeoZoneInclusionFilter;
  let barcelonaFilter: CityGeoZoneInclusionFilter;
  let getafeFilter: CityGeoZoneInclusionFilter;
  let madridInBarcelonaFilter: CityGeoZoneInclusionFilter;
  let lisbonFilter: CityGeoZoneInclusionFilter;
  let solFilter: ZipGeoZoneInclusionFilter;
  let otherZipFilter: ZipGeoZoneInclusionFilter;
  let getafeSolZipFilter: ZipGeoZoneInclusionFilter;
  let barcelonaProvinceSolZipFilter: ZipGeoZoneInclusionFilter;

  beforeAll(() => {
    const serviceZone: ServiceZone = {
      fulfillmentSetId: '30000000-0000-4000-8000-000000000001',
      id: 'iberia',
      name: 'Iberia',
    };

    spain = {
      country_code: 'ES',
      id: 'spain',
      serviceZone,
      type: GeoZoneType.country,
    };
    madridProvince = {
      country_code: 'ES',
      id: 'madrid-province',
      province_code: 'M',
      serviceZone,
      type: GeoZoneType.province,
    };
    madrid = {
      city: 'Madrid',
      country_code: 'ES',
      id: 'madrid',
      province_code: 'M',
      serviceZone,
      type: GeoZoneType.city,
    };
    sol = {
      city: 'Madrid',
      country_code: 'ES',
      id: 'sol',
      province_code: 'M',
      serviceZone,
      type: GeoZoneType.zip,
      zip: '28013',
    };
    spainFilter = {
      country_code: 'ES',
      type: GeoZoneType.country,
    };
    madridProvinceFilter = {
      country_code: 'ES',
      province_code: 'M',
      type: GeoZoneType.province,
    };
    barcelonaProvinceFilter = {
      country_code: 'ES',
      province_code: 'B',
      type: GeoZoneType.province,
    };
    madridFilter = {
      city: 'Madrid',
      country_code: 'ES',
      province_code: 'M',
      type: GeoZoneType.city,
    };
    barcelonaFilter = {
      city: 'Barcelona',
      country_code: 'ES',
      province_code: 'B',
      type: GeoZoneType.city,
    };
    getafeFilter = {
      city: 'Getafe',
      country_code: 'ES',
      province_code: 'M',
      type: GeoZoneType.city,
    };
    madridInBarcelonaFilter = {
      city: 'Madrid',
      country_code: 'ES',
      province_code: 'B',
      type: GeoZoneType.city,
    };
    lisbonFilter = {
      city: 'Lisbon',
      country_code: 'PT',
      province_code: '11',
      type: GeoZoneType.city,
    };
    solFilter = {
      city: 'Madrid',
      country_code: 'ES',
      province_code: 'M',
      type: GeoZoneType.zip,
      zip: '28013',
    };
    otherZipFilter = {
      city: 'Madrid',
      country_code: 'ES',
      province_code: 'M',
      type: GeoZoneType.zip,
      zip: '28001',
    };
    getafeSolZipFilter = {
      city: 'Getafe',
      country_code: 'ES',
      province_code: 'M',
      type: GeoZoneType.zip,
      zip: '28013',
    };
    barcelonaProvinceSolZipFilter = {
      city: 'Madrid',
      country_code: 'ES',
      province_code: 'B',
      type: GeoZoneType.zip,
      zip: '28013',
    };
  });

  describe('having a country geo zone for Spain', () => {
    describe('having a Madrid city inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(spain, madridFilter);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a Spain country inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(spain, spainFilter);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a Lisbon city inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(spain, lisbonFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('having a Madrid province geo zone', () => {
    describe('having a Madrid city inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madridProvince, madridFilter);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a Barcelona city inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madridProvince, barcelonaFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Spain country inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madridProvince, spainFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Madrid province inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madridProvince, madridProvinceFilter);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a Barcelona province inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madridProvince, barcelonaProvinceFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Getafe city inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madridProvince, getafeFilter);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a Getafe zip inclusion filter with the Sol zip', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madridProvince, getafeSolZipFilter);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a Sol zip inclusion filter for province B', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(
            madridProvince,
            barcelonaProvinceSolZipFilter,
          );
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('having a Madrid city geo zone', () => {
    describe('having a Sol zip inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madrid, solFilter);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a Spain country inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madrid, spainFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Madrid city inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madrid, madridFilter);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having a Madrid province inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madrid, madridProvinceFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Getafe city inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madrid, getafeFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Madrid city inclusion filter for province B', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madrid, madridInBarcelonaFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Getafe zip inclusion filter with the Sol zip', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madrid, getafeSolZipFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Sol zip inclusion filter for province B', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(madrid, barcelonaProvinceSolZipFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe('having a Sol zip geo zone', () => {
    describe('having the same zip inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(sol, solFilter);
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    });

    describe('having another Madrid zip inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(sol, otherZipFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Madrid city inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(sol, madridFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Spain country inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(sol, spainFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Madrid province inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(sol, madridProvinceFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Getafe city inclusion filter', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(sol, getafeFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Getafe zip inclusion filter with the Sol zip', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(sol, getafeSolZipFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });

    describe('having a Sol zip inclusion filter for province B', () => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(sol, barcelonaProvinceSolZipFilter);
        });

        it('should return false', () => {
          expect(result).toBe(false);
        });
      });
    });
  });

  describe.each<[string, () => GeoZone, () => GeoZoneInclusionFilter]>([
    [
      'a region and a province inside it',
      (): GeoZone => ({ ...madridProvince, province_code: 'MD' }),
      (): GeoZoneInclusionFilter => madridProvinceFilter,
    ],
    [
      'a city in a region and an address in a province inside it',
      (): GeoZone => ({ ...madrid, province_code: 'MD' }),
      (): GeoZoneInclusionFilter => madridFilter,
    ],
    [
      'a city and the same one in another case and with spaces',
      (): GeoZone => madrid,
      (): GeoZoneInclusionFilter => ({ ...madridFilter, city: ' MADRID ' }),
    ],
    [
      'a zip and the same one with spaces',
      (): GeoZone => sol,
      (): GeoZoneInclusionFilter => ({ ...solFilter, zip: '28013 ' }),
    ],
    [
      'a zip with an inner space and the same one without it',
      (): GeoZone => ({ ...sol, zip: 'EH6 5DT' }),
      (): GeoZoneInclusionFilter => ({ ...solFilter, zip: 'eh65dt' }),
    ],
  ])(
    'having %s',
    (
      _: string,
      buildGeoZone: () => GeoZone,
      buildFilter: () => GeoZoneInclusionFilter,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = geoZoneIncludes(buildGeoZone(), buildFilter());
        });

        it('should return true', () => {
          expect(result).toBe(true);
        });
      });
    },
  );

  describe('having a province and the region that contains it', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = geoZoneIncludes(madridProvince, {
          ...madridProvinceFilter,
          province_code: 'MD',
        });
      });

      it('should return false', () => {
        expect(result).toBe(false);
      });
    });
  });
});
