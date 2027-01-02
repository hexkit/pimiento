import {
  type FulfillmentSet,
  type GeoZone,
  type ServiceZone,
  type ShippingOption,
  type ShippingProfile,
  type StockLocation,
} from '@pimiento/backend-fulfillment-grpc';
import {
  type GeoZone as HttpGeoZone,
  type GeoZoneCreation,
  type ShippingOption as HttpShippingOption,
  type ShippingOptionCreation,
  type StockLocation as HttpStockLocation,
  type StockLocationCreation,
} from '@pimiento/backend-http';

import { PriceFixtures } from '../../../../prices/adapter/http/fixtures/PriceFixtures.js';
import { StoreFixtures } from '../../../../stores/adapter/http/fixtures/StoreFixtures.js';

export class FulfillmentFixtures {
  public static get anyFulfillmentSet(): FulfillmentSet {
    const fixture: FulfillmentSet = {
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      id: '3a7c1e5f-0d2b-4c6e-8f1a-9b3d5e7f1a2c',
      name: 'Home delivery',
      stockLocationId: FulfillmentFixtures.anyStockLocation.id,
      storeId: StoreFixtures.any.id,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get anyStockLocation(): StockLocation {
    const fixture: StockLocation = {
      address: {
        address1: 'Calle de Alcalá 1',
        address2: 'Nave 2',
        city: 'Madrid',
        company: 'Pimiento',
        countryCode: 'ES',
        phone: '+34910000000',
        postalCode: '28014',
        provinceCode: 'M',
      },
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      id: '1c5e9f3b-8a0d-4e4a-8b9c-7d1f3a5b9c0e',
      name: 'Madrid warehouse',
      storeId: StoreFixtures.any.id,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get anyStockLocationCreation(): StockLocationCreation {
    const fixture: StockLocationCreation = {
      address: {
        address1: 'Calle de Alcalá 1',
        address2: 'Nave 2',
        city: 'Madrid',
        company: 'Pimiento',
        countryCode: 'ES',
        phone: '+34910000000',
        postalCode: '28014',
        provinceCode: 'M',
      },
      name: FulfillmentFixtures.anyStockLocation.name,
    };

    return fixture;
  }

  public static get anyHttpStockLocation(): HttpStockLocation {
    const fixture: HttpStockLocation = {
      address: {
        address1: 'Calle de Alcalá 1',
        address2: 'Nave 2',
        city: 'Madrid',
        company: 'Pimiento',
        countryCode: 'ES',
        phone: '+34910000000',
        postalCode: '28014',
        provinceCode: 'M',
      },
      id: FulfillmentFixtures.anyStockLocation.id,
      name: FulfillmentFixtures.anyStockLocation.name,
      storeId: FulfillmentFixtures.anyStockLocation.storeId,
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

  public static get anyShippingOption(): ShippingOption {
    const fixture: ShippingOption = {
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      id: '0b4d8f2a-7e9c-4d3f-9a8b-6c0e2f4a8b9d',
      name: 'Express',
      priceSetId: PriceFixtures.anyPrice.priceSetId,
      serviceZoneId: FulfillmentFixtures.anyServiceZone.id,
      shippingProfileId: FulfillmentFixtures.anyShippingProfile.id,
      stockLocationId: FulfillmentFixtures.anyStockLocation.id,
      storeId: StoreFixtures.any.id,
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get anyShippingOptionCreation(): ShippingOptionCreation {
    const fixture: ShippingOptionCreation = {
      name: FulfillmentFixtures.anyShippingOption.name,
      priceSet: { prices: [{ currencyCode: 'usd', decimals: 2, value: 1050 }] },
      serviceZoneId: FulfillmentFixtures.anyShippingOption.serviceZoneId,
    };

    return fixture;
  }

  public static get anyHttpShippingOption(): HttpShippingOption {
    const fixture: HttpShippingOption = {
      id: FulfillmentFixtures.anyShippingOption.id,
      name: FulfillmentFixtures.anyShippingOption.name,
      priceSet: {
        id: FulfillmentFixtures.anyShippingOption.priceSetId,
        prices: [{ currencyCode: 'usd', decimals: 2, value: 1050 }],
      },
      serviceZoneId: FulfillmentFixtures.anyShippingOption.serviceZoneId,
      shippingProfileId:
        FulfillmentFixtures.anyShippingOption.shippingProfileId,
      storeId: FulfillmentFixtures.anyShippingOption.storeId,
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
