import { type ProductOption } from '@pimiento/backend-product-grpc';

export class ProductOptionFixtures {
  public static get withTitleColor(): ProductOption {
    const fixture: ProductOption = {
      createdAt: undefined,
      id: 'color-option-id',
      isExclusive: false,
      storeId: 'store-id',
      title: 'Color',
      updatedAt: undefined,
      values: [
        { id: 'forest-id', rank: 0, value: 'Forest' },
        { id: 'navy-id', rank: 1, value: 'Navy Blue' },
      ],
    };

    return fixture;
  }

  public static get withTitleVolume(): ProductOption {
    const fixture: ProductOption = {
      createdAt: undefined,
      id: 'volume-option-id',
      isExclusive: true,
      storeId: 'store-id',
      title: 'Volume',
      updatedAt: undefined,
      values: [
        { id: '32-l-id', rank: 0, value: '32 L' },
        { id: '45-l-id', rank: 1, value: '45 L' },
      ],
    };

    return fixture;
  }
}
