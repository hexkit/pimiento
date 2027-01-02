import { type PriceRegion as HttpPriceRegion } from '@pimiento/backend-http';
import {
  type Currency,
  type Price,
  type PriceRegion,
  type PriceRegionCountry,
} from '@pimiento/backend-price-currency-grpc';

export class PriceFixtures {
  public static get anyCurrency(): Currency {
    const fixture: Currency = {
      code: 'usd',
      decimalDigits: 2,
      id: '1c5e9a3d-8f0b-4e4a-9b9c-7d1f3a5b9c0e',
      name: 'US Dollar',
      nativeSymbol: '$',
      symbol: 'US$',
    };

    return fixture;
  }

  public static get anyPrice(): Price {
    const fixture: Price = {
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      currencyCode: PriceFixtures.anyCurrency.code,
      decimals: 2,
      id: '2d6f0b4e-9a1c-4f5b-8c0d-8e2a4b6c0d1f',
      priceSetId: '3e7a1c5f-0b2d-4a6c-9d1e-9f3b5c7d1e2a',
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
      value: 1050n,
    };

    return fixture;
  }

  public static get anyPriceRegion(): PriceRegion {
    const fixture: PriceRegion = {
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      currencyCode: 'eur',
      id: '80000000-0000-4000-8000-000000000001',
      name: 'Eurozone',
      pricesIncludeTax: true,
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    };

    return fixture;
  }

  public static get anyPriceRegionCountries(): PriceRegionCountry[] {
    const fixture: PriceRegionCountry[] = [
      {
        countryCode: 'ES',
        id: '90000000-0000-4000-8000-000000000001',
        regionId: PriceFixtures.anyPriceRegion.id,
      },
      {
        countryCode: 'FR',
        id: '90000000-0000-4000-8000-000000000002',
        regionId: PriceFixtures.anyPriceRegion.id,
      },
    ];

    return fixture;
  }

  public static get anyHttpPriceRegion(): HttpPriceRegion {
    const fixture: HttpPriceRegion = {
      countryCodes: ['ES', 'FR'],
      currencyCode: 'eur',
      id: '80000000-0000-4000-8000-000000000001',
      name: 'Eurozone',
      pricesIncludeTax: true,
      storeId: '2f1e4c3a-6b7d-4e8f-9a0b-1c2d3e4f5a6b',
    };

    return fixture;
  }
}
