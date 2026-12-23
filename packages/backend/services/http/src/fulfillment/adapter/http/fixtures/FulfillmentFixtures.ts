import {
  type FulfillmentSet,
  type GeoZone,
  type ServiceZone,
  type ShippingProfile,
} from '@pimiento/backend-fulfillment-grpc';
import {
  type GeoZone as HttpGeoZone,
  type GeoZoneCreation,
} from '@pimiento/backend-http';

import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';

export class FulfillmentFixtures {
  public static get anyFulfillmentSet(): FulfillmentSet {
    const fixture: FulfillmentSet = {
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      id: '3a7c1e5f-0d2b-4c6e-8f1a-9b3d5e7f1a2c',
      name: 'Home delivery',
      storeId: StoreFixtures.any.id,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get anyServiceZone(): ServiceZone {
    const fixture: ServiceZone = {
      fulfillmentSetId: FulfillmentFixtures.anyFulfillmentSet.id,
      id: '4b8d2f6a-1e3c-4d7f-9a2b-0c4e6f8a2b3d',
      name: 'Iberia',
    };

    return fixture;
  }

  public static get anyShippingProfile(): ShippingProfile {
    const fixture: ShippingProfile = {
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      id: '9a3c7e1f-6d8b-4c2e-8f7a-5b9d1e3f7a8c',
      name: 'Fragile',
      storeId: StoreFixtures.any.id,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get countryGeoZone(): GeoZone {
    const fixture: GeoZone = {
      id: '5c9e3a7b-2f4d-4e8a-8b3c-1d5f7a9b3c4e',
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
      zone: { $case: 'country', country: { countryCode: 'ES' } },
    };

    return fixture;
  }

  public static get provinceGeoZone(): GeoZone {
    const fixture: GeoZone = {
      id: '6d0f4b8c-3a5e-4f9b-9c4d-2e6a8b0c4d5f',
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
      zone: {
        $case: 'province',
        province: { countryCode: 'ES', provinceCode: 'M' },
      },
    };

    return fixture;
  }

  public static get cityGeoZone(): GeoZone {
    const fixture: GeoZone = {
      id: '7e1a5c9d-4b6f-4a0c-8d5e-3f7b9c1d5e6a',
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
      zone: {
        $case: 'city',
        city: { city: 'Madrid', countryCode: 'ES', provinceCode: 'M' },
      },
    };

    return fixture;
  }

  public static get zipGeoZone(): GeoZone {
    const fixture: GeoZone = {
      id: '8f2b6d0e-5c7a-4b1d-9e6f-4a8c0d2e6f7b',
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
      zone: {
        $case: 'zip',
        zip: {
          city: 'Madrid',
          countryCode: 'ES',
          provinceCode: 'M',
          zip: '28001',
        },
      },
    };

    return fixture;
  }

  public static get geoZoneWithoutZone(): GeoZone {
    const fixture: GeoZone = {
      id: FulfillmentFixtures.countryGeoZone.id,
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
    };

    return fixture;
  }

  public static get countryGeoZoneCreation(): GeoZoneCreation {
    const fixture: GeoZoneCreation = { countryCode: 'ES', type: 'country' };

    return fixture;
  }

  public static get provinceGeoZoneCreation(): GeoZoneCreation {
    const fixture: GeoZoneCreation = {
      countryCode: 'ES',
      provinceCode: 'M',
      type: 'province',
    };

    return fixture;
  }

  public static get cityGeoZoneCreation(): GeoZoneCreation {
    const fixture: GeoZoneCreation = {
      city: 'Madrid',
      countryCode: 'ES',
      provinceCode: 'M',
      type: 'city',
    };

    return fixture;
  }

  public static get zipGeoZoneCreation(): GeoZoneCreation {
    const fixture: GeoZoneCreation = {
      city: 'Madrid',
      countryCode: 'ES',
      provinceCode: 'M',
      type: 'zip',
      zip: '28001',
    };

    return fixture;
  }

  public static get httpCountryGeoZone(): HttpGeoZone {
    const fixture: HttpGeoZone = {
      countryCode: 'ES',
      id: FulfillmentFixtures.countryGeoZone.id,
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
      type: 'country',
    };

    return fixture;
  }

  public static get httpProvinceGeoZone(): HttpGeoZone {
    const fixture: HttpGeoZone = {
      countryCode: 'ES',
      id: FulfillmentFixtures.provinceGeoZone.id,
      provinceCode: 'M',
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
      type: 'province',
    };

    return fixture;
  }

  public static get httpCityGeoZone(): HttpGeoZone {
    const fixture: HttpGeoZone = {
      city: 'Madrid',
      countryCode: 'ES',
      id: FulfillmentFixtures.cityGeoZone.id,
      provinceCode: 'M',
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
      type: 'city',
    };

    return fixture;
  }

  public static get httpZipGeoZone(): HttpGeoZone {
    const fixture: HttpGeoZone = {
      city: 'Madrid',
      countryCode: 'ES',
      id: FulfillmentFixtures.zipGeoZone.id,
      provinceCode: 'M',
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
      type: 'zip',
      zip: '28001',
    };

    return fixture;
  }
}
