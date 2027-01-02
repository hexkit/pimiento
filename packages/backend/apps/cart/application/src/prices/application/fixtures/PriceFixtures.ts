import { type CountryCurrency } from '../../domain/models/CountryCurrency.js';
import { type Price } from '../../domain/models/Price.js';

export class PriceFixtures {
  public static get anyCurrency(): CountryCurrency {
    return { code: 'eur', decimalDigits: 2, pricesIncludeTax: true };
  }

  public static get ofProductVariant(): Price {
    return {
      currencyCode: 'eur',
      decimals: 2,
      priceSetId: '0000000b-0000-4000-8000-000000000000',
      value: 1050n,
    };
  }

  public static get ofShippingOption(): Price {
    return {
      currencyCode: 'eur',
      decimals: 2,
      priceSetId: '0000000c-0000-4000-8000-000000000000',
      value: 495n,
    };
  }
}
