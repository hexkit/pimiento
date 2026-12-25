import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { ProductVariantRemovalService } from '../../../productVariants/application/services/ProductVariantRemovalService.js';
import { type Product } from '../../domain/models/Product.js';
import { type ProductFindFilters } from '../models/ProductFindFilters.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import {
  type ProductPersistenceOutputPort,
  productPersistenceOutputPortIdentifier,
} from '../ports/ProductPersistenceOutputPort.js';

@injectable()
export class ProductRemovalService {
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;
  readonly #productVariantRemovalService: ProductVariantRemovalService;

  constructor(
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
    @inject(ProductVariantRemovalService)
    productVariantRemovalService: ProductVariantRemovalService,
  ) {
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
    this.#productVariantRemovalService = productVariantRemovalService;
  }

  public async removeMany(filters: ProductFindFilters): Promise<void> {
    await this.remove(
      await this.#productPersistenceOutputPort.findMany(
        new ProductFindQuery({ filters }),
      ),
    );
  }

  public async remove(products: readonly Product[]): Promise<void> {
    if (products.length === 0) {
      return;
    }

    const ids: string[] = products.map(
      (product: Product): string => product.id,
    );

    await this.#productVariantRemovalService.removeMany({ productIds: ids });

    await this.#productPersistenceOutputPort.deleteMany(ids);
  }
}
