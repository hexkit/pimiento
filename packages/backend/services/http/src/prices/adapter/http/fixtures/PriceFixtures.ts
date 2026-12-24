import {
  type Currency,
  type Price,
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
}
