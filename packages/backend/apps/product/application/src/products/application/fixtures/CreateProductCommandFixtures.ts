import { type Product } from '../../domain/models/Product.js';
import { type ProductImage } from '../../domain/models/ProductImage.js';
import { type ProductOptionSelection } from '../../domain/models/ProductOptionSelection.js';
import { type CreateProductCommand } from '../models/CreateProductCommand.js';
import { type CreateProductImageCommand } from '../models/CreateProductImageCommand.js';
import { type SetProductOptionCommand } from '../models/SetProductOptionCommand.js';
import { ProductFixtures } from './ProductFixtures.js';

export class CreateProductCommandFixtures {
  public static get any(): CreateProductCommand {
    return CreateProductCommandFixtures.#fromProduct(ProductFixtures.any);
  }

  public static get withRequiredFieldsOnly(): CreateProductCommand {
    return CreateProductCommandFixtures.#fromProduct(
      ProductFixtures.withRequiredFieldsOnly,
    );
  }

  static #fromProduct({
    createdAt: _createdAt,
    images,
    options,
    storeId: _storeId,
    updatedAt: _updatedAt,
    ...product
  }: Product): CreateProductCommand {
    return {
      ...product,
      images: images.map((image: ProductImage): CreateProductImageCommand => ({
        id: image.id,
        url: image.url,
      })),
      options: options.map(
        (option: ProductOptionSelection): SetProductOptionCommand => ({
          kind: 'existing',
          ...option,
        }),
      ),
    };
  }
}
