import { type UpdateProductCategoryCommand } from '../models/UpdateProductCategoryCommand.js';
import { ProductCategoryFixtures } from './ProductCategoryFixtures.js';

export class UpdateProductCategoryCommandFixtures {
  public static get withNoChanges(): Readonly<UpdateProductCategoryCommand> {
    return {
      description: undefined,
      handle: undefined,
      id: ProductCategoryFixtures.any.id,
      isActive: undefined,
      isInternal: undefined,
      name: undefined,
      parentCategoryId: undefined,
      rank: undefined,
      storeId: ProductCategoryFixtures.any.storeId,
      taxClassId: undefined,
    };
  }
}
