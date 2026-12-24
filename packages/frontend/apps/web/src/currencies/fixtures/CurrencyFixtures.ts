import { type Currency, type CurrencyList } from '@pimiento/backend-http';

export class CurrencyFixtures {
  public static get any(): Currency {
    const fixture: Currency = {
      code: 'usd',
      decimalDigits: 2,
      name: 'US Dollar',
      nativeSymbol: '$',
      symbol: 'US$',
    };

    return fixture;
  }

  public static get anyList(): CurrencyList {
    const fixture: CurrencyList = {
      currencies: [CurrencyFixtures.withCodeEur, CurrencyFixtures.any],
    };

    return fixture;
  }

  public static get withCodeEur(): Currency {
    const fixture: Currency = {
      code: 'eur',
      decimalDigits: 2,
      name: 'Euro',
      nativeSymbol: '€',
      symbol: '€',
    };

    return fixture;
  }
}
