import { ProductOptionFixtures } from '../../../productOptions/application/fixtures/ProductOptionFixtures.js';
import { type ProductVariant } from '../../domain/models/ProductVariant.js';
import { type ProductVariantOptionValue } from '../../domain/models/ProductVariantOptionValue.js';
import { type PricedProductVariant } from '../models/PricedProductVariant.js';
import { ProductVariantFixtures } from './ProductVariantFixtures.js';

export class PricedProductVariantFixtures {
  public static get any(): PricedProductVariant {
    return PricedProductVariantFixtures.#fromProductVariant(
      ProductVariantFixtures.any,
    );
  }

  public static get withRequiredFieldsOnly(): PricedProductVariant {
    return PricedProductVariantFixtures.#fromProductVariant(
      ProductVariantFixtures.withRequiredFieldsOnly,
    );
  }

  static #fromProductVariant({
    createdAt: _createdAt,
    optionValueIds,
    updatedAt: _updatedAt,
    ...productVariant
  }: ProductVariant): PricedProductVariant {
    return {
      ...productVariant,
      optionValues: optionValueIds.map(
        (valueId: string): ProductVariantOptionValue => ({
          optionId: ProductOptionFixtures.any.id,
          valueId,
        }),
      ),
    };
  }
}
