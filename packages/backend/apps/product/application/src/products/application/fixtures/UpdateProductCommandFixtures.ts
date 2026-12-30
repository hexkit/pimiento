import { type UpdateProductCommand } from '../models/UpdateProductCommand.js';
import { ProductFixtures } from './ProductFixtures.js';

export class UpdateProductCommandFixtures {
  public static get withNoChanges(): Readonly<UpdateProductCommand> {
    return {
      categoryIds: undefined,
      categoryIdsToAdd: [],
      categoryIdsToRemove: [],
      description: undefined,
      handle: undefined,
      height: undefined,
      hsCode: undefined,
      id: ProductFixtures.any.id,
      images: undefined,
      length: undefined,
      material: undefined,
      midCode: undefined,
      options: undefined,
      originCountry: undefined,
      shippingProfileId: undefined,
      status: undefined,
      storeId: ProductFixtures.any.storeId,
      subtitle: undefined,
      tagIds: undefined,
      tagIdsToAdd: [],
      tagIdsToRemove: [],
      thumbnail: undefined,
      title: undefined,
      typeId: undefined,
      weight: undefined,
      width: undefined,
    };
  }
}
