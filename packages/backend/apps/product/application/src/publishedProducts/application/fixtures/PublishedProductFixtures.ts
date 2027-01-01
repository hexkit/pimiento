import { ProductOptionFixtures } from '../../../productOptions/application/fixtures/ProductOptionFixtures.js';
import { ProductFixtures } from '../../../products/application/fixtures/ProductFixtures.js';
import { type PublishedProduct } from '../../domain/models/PublishedProduct.js';

export class PublishedProductFixtures {
  public static get any(): PublishedProduct {
    const fixture: PublishedProduct = {
      description: ProductFixtures.any.description,
      handle: ProductFixtures.any.handle,
      id: ProductFixtures.any.id,
      images: ProductFixtures.any.images,
      isShippable: true,
      options: [
        {
          id: ProductOptionFixtures.any.id,
          title: ProductOptionFixtures.any.title,
          values: ProductOptionFixtures.any.values,
        },
      ],
      storeId: ProductFixtures.any.storeId,
      subtitle: ProductFixtures.any.subtitle,
      thumbnail: ProductFixtures.any.thumbnail,
      title: ProductFixtures.any.title,
    };

    return fixture;
  }
}
