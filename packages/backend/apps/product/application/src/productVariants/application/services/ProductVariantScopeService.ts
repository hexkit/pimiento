import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { ProductFindQuery } from '../../../products/application/models/ProductFindQuery.js';
import { ProductImageNotFoundError } from '../../../products/application/models/ProductImageNotFoundError.js';
import { ProductNotFoundError } from '../../../products/application/models/ProductNotFoundError.js';
import {
  type ProductPersistenceOutputPort,
  productPersistenceOutputPortIdentifier,
} from '../../../products/application/ports/ProductPersistenceOutputPort.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { type ProductImage } from '../../../products/domain/models/ProductImage.js';
import { countDistinctIds } from '../../../uuid/domain/calculations/countDistinctIds.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { findProductVariantOptionValues } from '../../domain/calculations/findProductVariantOptionValues.js';
import { type ProductVariant } from '../../domain/models/ProductVariant.js';
import { type ProductVariantOptionValue } from '../../domain/models/ProductVariantOptionValue.js';
import { type DeleteManyProductVariantCommand } from '../models/DeleteManyProductVariantCommand.js';
import { ProductVariantFindQuery } from '../models/ProductVariantFindQuery.js';
import { ProductVariantNotFoundError } from '../models/ProductVariantNotFoundError.js';
import { ProductVariantOptionsInvalidError } from '../models/ProductVariantOptionsInvalidError.js';
import {
  type ProductVariantPersistenceOutputPort,
  productVariantPersistenceOutputPortIdentifier,
} from '../ports/ProductVariantPersistenceOutputPort.js';

@injectable()
export class ProductVariantScopeService {
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;
  readonly #productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort;

  constructor(
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
    @inject(productVariantPersistenceOutputPortIdentifier)
    productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort,
  ) {
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
    this.#productVariantPersistenceOutputPort =
      productVariantPersistenceOutputPort;
  }

  public assertImagesOfProduct(
    product: Product,
    imageIds: readonly string[],
  ): void {
    const productImageIds: string[] = product.images.map(
      (image: ProductImage): string => image.id,
    );

    if (
      !imageIds.every((imageId: string): boolean =>
        productImageIds.includes(imageId.toLowerCase()),
      )
    ) {
      throw new ProductImageNotFoundError();
    }
  }

  public async findProductOfStore(
    storeId: string,
    productId: string,
  ): Promise<Product> {
    if (!isUuid(storeId) || !isUuid(productId)) {
      throw new ProductNotFoundError();
    }

    const product: Product | null =
      await this.#productPersistenceOutputPort.findOne(
        new ProductFindQuery({
          filters: { ids: [productId], storeIds: [storeId] },
        }),
      );

    if (product === null) {
      throw new ProductNotFoundError();
    }

    return product;
  }

  public async findProductVariantsOfProduct({
    ids,
    productId,
    storeId,
  }: DeleteManyProductVariantCommand): Promise<ProductVariant[]> {
    if (!isUuid(storeId) || !isUuid(productId) || !ids.every(isUuid)) {
      throw new ProductVariantNotFoundError();
    }

    const productVariants: ProductVariant[] =
      await this.#productVariantPersistenceOutputPort.findMany(
        new ProductVariantFindQuery({
          filters: { ids, productIds: [productId], storeIds: [storeId] },
        }),
      );

    if (productVariants.length < countDistinctIds(ids)) {
      throw new ProductVariantNotFoundError();
    }

    return productVariants;
  }

  public getOptionValuesOfProduct(
    product: Product,
    optionValueIds: readonly string[],
  ): ProductVariantOptionValue[] {
    const optionValues: ProductVariantOptionValue[] | undefined =
      findProductVariantOptionValues(product.options, optionValueIds);

    if (optionValues === undefined) {
      throw new ProductVariantOptionsInvalidError();
    }

    return optionValues;
  }
}
