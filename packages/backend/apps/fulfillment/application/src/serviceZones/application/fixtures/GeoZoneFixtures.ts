import { type CityGeoZone } from '../../domain/models/CityGeoZone.js';
import { type CountryGeoZone } from '../../domain/models/CountryGeoZone.js';
import { GeoZoneType } from '../../domain/models/GeoZoneType.js';
import { type ProvinceGeoCode } from '../../domain/models/ProvinceGeoCode.js';
import { type ZipGeoZone } from '../../domain/models/ZipGeoZone.js';
import { ServiceZoneFixtures } from './ServiceZoneFixtures.js';

export class GeoZoneFixtures {
  public static get any(): CountryGeoZone {
    return GeoZoneFixtures.withTypeCountry;
  }

  public static get withTypeCity(): CityGeoZone {
    const fixture: CityGeoZone = {
      city: 'Madrid',
      country_code: 'ES',
      id: '20000000-0000-4000-8000-000000000003',
      province_code: 'M',
      serviceZone: ServiceZoneFixtures.any,
      type: GeoZoneType.city,
    };

    return fixture;
  }

  public static get withTypeCountry(): CountryGeoZone {
    const fixture: CountryGeoZone = {
      country_code: 'ES',
      id: '20000000-0000-4000-8000-000000000001',
      serviceZone: ServiceZoneFixtures.any,
      type: GeoZoneType.country,
    };

    return fixture;
  }

  public static get withTypeProvince(): ProvinceGeoCode {
    const fixture: ProvinceGeoCode = {
      country_code: 'ES',
      id: '20000000-0000-4000-8000-000000000002',
      province_code: 'M',
      serviceZone: ServiceZoneFixtures.any,
      type: GeoZoneType.province,
    };

    return fixture;
  }

  public static get withTypeZip(): ZipGeoZone {
    const fixture: ZipGeoZone = {
      city: 'Madrid',
      country_code: 'ES',
      id: '20000000-0000-4000-8000-000000000004',
      province_code: 'M',
      serviceZone: ServiceZoneFixtures.any,
      type: GeoZoneType.zip,
      zip: '28013',
    };

    return fixture;
  }
}
