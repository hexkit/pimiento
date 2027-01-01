import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { indexBy } from '../../../collections/domain/calculations/indexBy.js';
import { type CatalogItems } from '../../domain/models/CatalogItems.js';
import { type CatalogProduct } from '../../domain/models/CatalogProduct.js';
import { type CatalogProductVariant } from '../../domain/models/CatalogProductVariant.js';
import {
  type ProductCatalogOutputPort,
  productCatalogOutputPortIdentifier,
} from '../ports/ProductCatalogOutputPort.js';

@injectable()
export class CatalogItemFinder {
  readonly #productCatalogOutputPort: ProductCatalogOutputPort;

  constructor(
    @inject(productCatalogOutputPortIdentifier)
    productCatalogOutputPort: ProductCatalogOutputPort,
  ) {
    this.#productCatalogOutputPort = productCatalogOutputPort;
  }

  public async find(
    productVariantIds: ReadonlySet<string>,
    storeIds: ReadonlySet<string>,
    deadline: Date,
  ): Promise<CatalogItems> {
    const productVariants: CatalogProductVariant[] =
      await this.#productCatalogOutputPort.findProductVariants(
        [...productVariantIds],
        [...storeIds],
        deadline,
      );
    const products: CatalogProduct[] =
      await this.#productCatalogOutputPort.findProducts(
        [
          ...new Set<string>(
            productVariants.map(
              (productVariant: CatalogProductVariant): string =>
                productVariant.productId,
            ),
          ),
        ],
        deadline,
      );

    return {
      productById: indexBy(
        products,
        (product: CatalogProduct): string => product.id,
      ),
      productVariantById: indexBy(
        productVariants,
        (productVariant: CatalogProductVariant): string => productVariant.id,
      ),
    };
  }
}
