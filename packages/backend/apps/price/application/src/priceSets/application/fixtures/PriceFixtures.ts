import { type Price } from '../../domain/models/Price.js';

export class PriceFixtures {
  public static get any(): Price {
    const fixture: Price = {
      createdAt: new Date('2026-12-23T00:00:00.000Z'),
      currencyCode: 'usd',
      decimals: 2,
      id: '70000000-0000-4000-8000-000000000001',
      priceSetId: '60000000-0000-4000-8000-000000000001',
      updatedAt: new Date('2026-12-23T00:00:00.000Z'),
      value: 1050n,
    };

    return fixture;
  }

  public static get withCurrencyCodeEur(): Price {
    const fixture: Price = {
      ...PriceFixtures.any,
      currencyCode: 'eur',
      id: '70000000-0000-4000-8000-000000000002',
      value: 950n,
    };

    return fixture;
  }

  public static get withCurrencyCodeUppercase(): Price {
    const fixture: Price = {
      ...PriceFixtures.any,
      currencyCode: 'USD',
    };

    return fixture;
  }

  public static get withDecimalsAboveMaximum(): Price {
    const fixture: Price = {
      ...PriceFixtures.any,
      decimals: 9,
    };

    return fixture;
  }

  public static get withDecimalsNegative(): Price {
    const fixture: Price = {
      ...PriceFixtures.any,
      decimals: -1,
    };

    return fixture;
  }

  public static get withValueNegative(): Price {
    const fixture: Price = {
      ...PriceFixtures.any,
      value: -1n,
    };

    return fixture;
  }

  public static get withValueZero(): Price {
    const fixture: Price = {
      ...PriceFixtures.any,
      value: 0n,
    };

    return fixture;
  }
}
