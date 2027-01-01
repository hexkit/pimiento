import 'reflect-metadata';

import { inject, injectable } from 'inversify';

import { type Price } from '../../../priceDirectory/application/models/Price.js';
import {
  type PriceDirectoryOutputPort,
  priceDirectoryOutputPortIdentifier,
} from '../../../priceDirectory/application/ports/PriceDirectoryOutputPort.js';
import { findLowestPrices } from '../../../prices/domain/calculations/findLowestPrices.js';
import { ProductFindQuery } from '../../../products/application/models/ProductFindQuery.js';
import {
  type ProductPersistenceOutputPort,
  productPersistenceOutputPortIdentifier,
} from '../../../products/application/ports/ProductPersistenceOutputPort.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { ProductStatus } from '../../../products/domain/models/ProductStatus.js';
import { ProductVariantFindQuery } from '../../../productVariants/application/models/ProductVariantFindQuery.js';
import {
  type ProductVariantPersistenceOutputPort,
  productVariantPersistenceOutputPortIdentifier,
} from '../../../productVariants/application/ports/ProductVariantPersistenceOutputPort.js';
import { type ProductVariant } from '../../../productVariants/domain/models/ProductVariant.js';
import { type IndexedProduct } from '../../domain/models/IndexedProduct.js';
import {
  type IndexedProductPersistenceOutputPort,
  indexedProductPersistenceOutputPortIdentifier,
} from '../ports/IndexedProductPersistenceOutputPort.js';
import {
  type SnapshotVersionOutputPort,
  snapshotVersionOutputPortIdentifier,
} from '../ports/SnapshotVersionOutputPort.js';

const PRODUCTS_PER_SNAPSHOT: number = 100;

@injectable()
export class IndexedProductSynchronizationService {
  readonly #indexedProductPersistenceOutputPort: IndexedProductPersistenceOutputPort;
  readonly #priceDirectoryOutputPort: PriceDirectoryOutputPort;
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;
  readonly #productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort;
  readonly #snapshotVersionOutputPort: SnapshotVersionOutputPort;

  constructor(
    @inject(indexedProductPersistenceOutputPortIdentifier)
    indexedProductPersistenceOutputPort: IndexedProductPersistenceOutputPort,
    @inject(priceDirectoryOutputPortIdentifier)
    priceDirectoryOutputPort: PriceDirectoryOutputPort,
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
    @inject(productVariantPersistenceOutputPortIdentifier)
    productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort,
    @inject(snapshotVersionOutputPortIdentifier)
    snapshotVersionOutputPort: SnapshotVersionOutputPort,
  ) {
    this.#indexedProductPersistenceOutputPort =
      indexedProductPersistenceOutputPort;
    this.#priceDirectoryOutputPort = priceDirectoryOutputPort;
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
    this.#productVariantPersistenceOutputPort =
      productVariantPersistenceOutputPort;
    this.#snapshotVersionOutputPort = snapshotVersionOutputPort;
  }

  public async synchronizeMany(productIds: readonly string[]): Promise<void> {
    for (
      let start: number = 0;
      start < productIds.length;
      start += PRODUCTS_PER_SNAPSHOT
    ) {
      await this.#synchronizeSnapshot(
        productIds.slice(start, start + PRODUCTS_PER_SNAPSHOT),
      );
    }
  }

  async #findPricesByProductId(
    productIds: readonly string[],
  ): Promise<Map<string, Price[]>> {
    const productVariants: ProductVariant[] =
      productIds.length === 0
        ? []
        : await this.#productVariantPersistenceOutputPort.findMany(
            new ProductVariantFindQuery({ filters: { productIds } }),
          );

    const productIdByPriceSetId: Map<string, string> = new Map(
      productVariants.map((productVariant: ProductVariant) => [
        productVariant.priceSetId,
        productVariant.productId,
      ]),
    );

    const prices: Price[] =
      await this.#priceDirectoryOutputPort.findByPriceSets([
        ...productIdByPriceSetId.keys(),
      ]);

    const pricesByProductId: Map<string, Price[]> = new Map();

    for (const price of prices) {
      const productId: string = productIdByPriceSetId.get(
        price.priceSetId,
      ) as string;

      pricesByProductId.set(productId, [
        ...(pricesByProductId.get(productId) ?? []),
        price,
      ]);
    }

    return pricesByProductId;
  }

  async #synchronizeSnapshot(productIds: readonly string[]): Promise<void> {
    const version: number = await this.#snapshotVersionOutputPort.take();

    const products: Product[] =
      await this.#productPersistenceOutputPort.findMany(
        new ProductFindQuery({
          filters: { ids: productIds, statuses: [ProductStatus.published] },
        }),
      );

    const pricesByProductId: Map<string, Price[]> =
      await this.#findPricesByProductId(
        products.map((product: Product): string => product.id),
      );

    await this.#indexedProductPersistenceOutputPort.applySnapshot({
      indexedProducts: products.map((product: Product): IndexedProduct =>
        this.#toIndexedProduct(
          product,
          pricesByProductId.get(product.id) ?? [],
        ),
      ),
      productIds,
      version,
    });
  }

  #toIndexedProduct(
    product: Product,
    prices: readonly Price[],
  ): IndexedProduct {
    return {
      createdAt: product.createdAt,
      description: product.description,
      handle: product.handle,
      id: product.id,
      lowestPrices: findLowestPrices(prices),
      storeId: product.storeId,
      subtitle: product.subtitle,
      thumbnail: product.thumbnail ?? product.images[0]?.url ?? null,
      title: product.title,
    };
  }
}
