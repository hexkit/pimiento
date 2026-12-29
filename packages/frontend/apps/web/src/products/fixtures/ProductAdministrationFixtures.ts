import { CurrencyFixtures } from '../../currencies/fixtures/CurrencyFixtures.ts';
import { ShippingProfileFixtures } from '../../fulfillment/fixtures/ShippingProfileFixtures.ts';
import { TaxClassFixtures } from '../../taxes/fixtures/TaxClassFixtures.ts';
import { type ProductAdministration } from '../models/ProductAdministration.ts';
import { ProductCategoryFixtures } from './ProductCategoryFixtures.ts';
import { ProductFixtures } from './ProductFixtures.ts';
import { ProductOptionFixtures } from './ProductOptionFixtures.ts';
import { ProductTermFixtures } from './ProductTermFixtures.ts';
import { ProductVariantFixtures } from './ProductVariantFixtures.ts';

export class ProductAdministrationFixtures {
  public static get any(): ProductAdministration {
    const fixture: ProductAdministration = {
      categories: [ProductCategoryFixtures.any],
      currencies: CurrencyFixtures.anyList.currencies,
      product: ProductFixtures.any,
      productOptions: [ProductOptionFixtures.any],
      sharedOptions: [
        ProductOptionFixtures.any,
        ProductOptionFixtures.withTitleSize,
      ],
      shippingProfiles: [ShippingProfileFixtures.any],
      tags: [ProductTermFixtures.anyTag],
      taxClass: TaxClassFixtures.any,
      types: [ProductTermFixtures.anyType],
      variantPage: ProductVariantFixtures.anyPage,
    };

    return fixture;
  }
}
