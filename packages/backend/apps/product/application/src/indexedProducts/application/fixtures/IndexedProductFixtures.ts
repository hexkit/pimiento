import { PriceFixtures } from '../../../priceDirectory/application/fixtures/PriceFixtures.js';
import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { type IndexedProduct } from '../../domain/models/IndexedProduct.js';

export class IndexedProductFixtures {
  public static get any(): IndexedProduct {
    const product: Product = ProductFixtures.any;

    const fixture: IndexedProduct = {
      createdAt: product.createdAt,
      description: product.description,
      handle: product.handle,
      id: product.id,
      lowestPrices: [
        {
          currencyCode: PriceFixtures.any.currencyCode,
          decimals: PriceFixtures.any.decimals,
          value: PriceFixtures.any.value,
        },
      ],
      storeId: product.storeId,
      subtitle: product.subtitle,
      thumbnail: product.thumbnail,
      title: product.title,
    };

    return fixture;
  }
}
