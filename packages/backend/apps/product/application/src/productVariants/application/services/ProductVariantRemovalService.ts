import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import {
  type PriceSetOutputPort,
  priceSetOutputPortIdentifier,
} from '../../../priceSets/application/ports/PriceSetOutputPort.js';
import { type ProductVariant } from '../../domain/models/ProductVariant.js';
import { type ProductVariantFindFilters } from '../models/ProductVariantFindFilters.js';
import { ProductVariantFindQuery } from '../models/ProductVariantFindQuery.js';
import {
  type ProductVariantPersistenceOutputPort,
  productVariantPersistenceOutputPortIdentifier,
} from '../ports/ProductVariantPersistenceOutputPort.js';

@injectable()
export class ProductVariantRemovalService {
  readonly #priceSetOutputPort: PriceSetOutputPort;
  readonly #productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort;

  constructor(
    @inject(priceSetOutputPortIdentifier)
    priceSetOutputPort: PriceSetOutputPort,
    @inject(productVariantPersistenceOutputPortIdentifier)
    productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort,
  ) {
    this.#priceSetOutputPort = priceSetOutputPort;
    this.#productVariantPersistenceOutputPort =
      productVariantPersistenceOutputPort;
  }

  public async removeMany(filters: ProductVariantFindFilters): Promise<void> {
    await this.remove(
      await this.#productVariantPersistenceOutputPort.findMany(
        new ProductVariantFindQuery({ filters }),
      ),
    );
  }

  public async remove(
    productVariants: readonly ProductVariant[],
  ): Promise<void> {
    if (productVariants.length === 0) {
      return;
    }

    const ids: string[] = productVariants.map(
      (productVariant: ProductVariant): string => productVariant.id,
    );

    await this.#priceSetOutputPort.deleteMany(
      productVariants.map(
        (productVariant: ProductVariant): string => productVariant.priceSetId,
      ),
    );

    await this.#productVariantPersistenceOutputPort.deleteMany(ids);
  }
}
