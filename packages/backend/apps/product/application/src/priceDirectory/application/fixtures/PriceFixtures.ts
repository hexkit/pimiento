import { ProductVariantFixtures } from '../../../productVariants/application/fixtures/ProductVariantFixtures.js';
import { type Price } from '../models/Price.js';

export class PriceFixtures {
  public static get any(): Price {
    const fixture: Price = {
      currencyCode: 'eur',
      decimals: 2,
      priceSetId: ProductVariantFixtures.any.priceSetId,
      value: 1999n,
    };

    return fixture;
  }

  public static get lowerOfAnotherVariant(): Price {
    const fixture: Price = {
      currencyCode: 'eur',
      decimals: 2,
      priceSetId: ProductVariantFixtures.withRequiredFieldsOnly.priceSetId,
      value: 1499n,
    };

    return fixture;
  }
}
