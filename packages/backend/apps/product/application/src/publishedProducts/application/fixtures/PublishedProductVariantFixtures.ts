import { PriceFixtures } from '../../../priceDirectory/application/fixtures/PriceFixtures.js';
import { ProductVariantFixtures } from '../../../productVariants/application/fixtures/ProductVariantFixtures.js';
import { type PublishedProductVariant } from '../../domain/models/PublishedProductVariant.js';

export class PublishedProductVariantFixtures {
  public static get any(): PublishedProductVariant {
    const fixture: PublishedProductVariant = {
      id: ProductVariantFixtures.any.id,
      imageIds: ProductVariantFixtures.any.imageIds,
      lowestPrices: [
        {
          currencyCode: PriceFixtures.any.currencyCode,
          decimals: PriceFixtures.any.decimals,
          value: PriceFixtures.any.value,
        },
      ],
      optionValueIds: ProductVariantFixtures.any.optionValueIds,
      productId: ProductVariantFixtures.any.productId,
      storeId: ProductVariantFixtures.any.storeId,
      thumbnail: ProductVariantFixtures.any.thumbnail,
      title: ProductVariantFixtures.any.title,
    };

    return fixture;
  }
}
