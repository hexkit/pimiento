import { ProductStatus } from '@pimiento/backend-product-grpc';

import { type SeedProduct } from '../models/SeedProduct.js';

export class SeedProductFixtures {
  public static get any(): SeedProduct {
    const fixture: SeedProduct = {
      categoryHandles: ['backpacks'],
      centsByCurrency: { eur: 14_500n, gbp: 12_500n, usd: 15_500n },
      description: 'A roll-top pack.',
      exclusiveOptions: [{ title: 'Volume', values: ['32 L', '45 L'] }],
      handle: 'switchback-pack',
      material: 'Polyester',
      originCountry: 'PT',
      sharedOptions: [{ title: 'Color', values: ['Forest', 'Navy Blue'] }],
      shippingProfileName: 'Bulky goods',
      skuPrefix: 'PACK',
      status: ProductStatus.PRODUCT_STATUS_PUBLISHED,
      subtitle: 'For long weekends',
      tags: ['recycled'],
      title: 'Switchback Pack',
      type: 'Equipment',
      weight: 1_250,
    };

    return fixture;
  }

  public static get withoutOptions(): SeedProduct {
    const fixture: SeedProduct = {
      ...SeedProductFixtures.any,
      exclusiveOptions: [],
      sharedOptions: [],
    };

    return fixture;
  }
}
