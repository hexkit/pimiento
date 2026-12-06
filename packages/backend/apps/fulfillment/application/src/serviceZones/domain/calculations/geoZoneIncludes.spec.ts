import { beforeAll, describe, expect, it } from 'vitest';

import { type CityGeoZone } from '../models/CityGeoZone.js';
import { type CityGeoZoneInclusionFilter } from '../models/CityGeoZoneInclusionFilter.js';
import { type CountryGeoZone } from '../models/CountryGeoZone.js';
import { type CountryGeoZoneInclusionFilter } from '../models/CountryGeoZoneInclusionFilter.js';
import { GeoZoneType } from '../models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../models/ProvinceGeoCode.js';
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
  let madridFilter: CityGeoZoneInclusionFilter;
  let barcelonaFilter: CityGeoZoneInclusionFilter;
  let lisbonFilter: CityGeoZoneInclusionFilter;
  let solFilter: ZipGeoZoneInclusionFilter;
  let otherZipFilter: ZipGeoZoneInclusionFilter;

  beforeAll(() => {
    const serviceZone: ServiceZone = {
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
  });
});
