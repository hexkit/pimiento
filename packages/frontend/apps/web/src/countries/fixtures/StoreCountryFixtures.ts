import { type StoreCountry } from '@pimiento/backend-http';

import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';

export class StoreCountryFixtures {
  public static get any(): StoreCountry {
    const fixture: StoreCountry = {
      countryCode: 'PT',
      currency: CurrencyFixtures.withCodeEur,
    };

    return fixture;
  }

  public static get anyList(): StoreCountry[] {
    const fixture: StoreCountry[] = [
      StoreCountryFixtures.any,
      StoreCountryFixtures.withCurrencyUsd,
    ];

    return fixture;
  }

  public static get withCurrencyUsd(): StoreCountry {
    const fixture: StoreCountry = {
      countryCode: 'US',
      currency: CurrencyFixtures.any,
    };

    return fixture;
  }
}
