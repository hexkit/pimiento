import { type GeoZone, type GeoZonePage } from '@pimiento/backend-http';

import { ServiceZoneFixtures } from './ServiceZoneFixtures.ts';

export class GeoZoneFixtures {
  public static get anyPage(): GeoZonePage {
    const fixture: GeoZonePage = {
      items: [GeoZoneFixtures.withTypeCountry],
      page: 1,
      pageSize: 20,
    };

    return fixture;
  }

  public static get withTypeCity(): GeoZone {
    const fixture: GeoZone = {
      city: 'Madrid',
      countryCode: 'ES',
      id: '2a3b4c5d-6e7f-4a8b-9c0d-1e2f3a4b5c03',
      provinceCode: 'M',
      serviceZoneId: ServiceZoneFixtures.any.id,
      type: 'city',
    };

    return fixture;
  }

  public static get withTypeCountry(): GeoZone {
    const fixture: GeoZone = {
      countryCode: 'ES',
      id: '2a3b4c5d-6e7f-4a8b-9c0d-1e2f3a4b5c01',
      serviceZoneId: ServiceZoneFixtures.any.id,
      type: 'country',
    };

    return fixture;
  }

  public static get withTypeProvince(): GeoZone {
    const fixture: GeoZone = {
      countryCode: 'ES',
      id: '2a3b4c5d-6e7f-4a8b-9c0d-1e2f3a4b5c02',
      provinceCode: 'M',
      serviceZoneId: ServiceZoneFixtures.any.id,
      type: 'province',
    };

    return fixture;
  }

  public static get withTypeZip(): GeoZone {
    const fixture: GeoZone = {
      city: 'Madrid',
      countryCode: 'ES',
      id: '2a3b4c5d-6e7f-4a8b-9c0d-1e2f3a4b5c04',
      provinceCode: 'M',
      serviceZoneId: ServiceZoneFixtures.any.id,
      type: 'zip',
      zip: '28013',
    };

    return fixture;
  }
}
