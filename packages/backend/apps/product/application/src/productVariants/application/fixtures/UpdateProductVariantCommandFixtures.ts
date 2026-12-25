import { type UpdateProductVariantCommand } from '../models/UpdateProductVariantCommand.js';
import { ProductVariantFixtures } from './ProductVariantFixtures.js';

export class UpdateProductVariantCommandFixtures {
  public static get withNoChanges(): Readonly<UpdateProductVariantCommand> {
    return {
      barcode: undefined,
      ean: undefined,
      height: undefined,
      hsCode: undefined,
      id: ProductVariantFixtures.any.id,
      imageIds: undefined,
      length: undefined,
      material: undefined,
      midCode: undefined,
      optionValueIds: undefined,
      originCountry: undefined,
      priceSet: undefined,
      productId: ProductVariantFixtures.any.productId,
      rank: undefined,
      sku: undefined,
      storeId: ProductVariantFixtures.any.storeId,
      thumbnail: undefined,
      title: undefined,
      upc: undefined,
      weight: undefined,
      width: undefined,
    };
  }
}
