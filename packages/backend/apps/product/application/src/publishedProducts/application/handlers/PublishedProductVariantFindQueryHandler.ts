import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { type Price } from '../../../priceDirectory/application/models/Price.js';
import {
  type PriceDirectoryOutputPort,
  priceDirectoryOutputPortIdentifier,
} from '../../../priceDirectory/application/ports/PriceDirectoryOutputPort.js';
import { findLowestPrices } from '../../../prices/domain/calculations/findLowestPrices.js';
import { ProductStatus } from '../../../products/domain/models/ProductStatus.js';
import { ProductVariantFindQuery } from '../../../productVariants/application/models/ProductVariantFindQuery.js';
import {
  type ProductVariantPersistenceOutputPort,
  productVariantPersistenceOutputPortIdentifier,
} from '../../../productVariants/application/ports/ProductVariantPersistenceOutputPort.js';
import { type ProductVariant } from '../../../productVariants/domain/models/ProductVariant.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type PublishedProductVariant } from '../../domain/models/PublishedProductVariant.js';
import { PublishedProductVariantFindQuery } from '../models/PublishedProductVariantFindQuery.js';

@QueryHandler({
  query: PublishedProductVariantFindQuery,
})
@injectable()
export class PublishedProductVariantFindQueryHandler implements CqrsQueryHandler<
  PublishedProductVariantFindQuery,
  PublishedProductVariant[]
> {
  readonly #priceDirectoryOutputPort: PriceDirectoryOutputPort;
  readonly #productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort;

  constructor(
    @inject(priceDirectoryOutputPortIdentifier)
    priceDirectoryOutputPort: PriceDirectoryOutputPort,
    @inject(productVariantPersistenceOutputPortIdentifier)
    productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort,
  ) {
    this.#priceDirectoryOutputPort = priceDirectoryOutputPort;
    this.#productVariantPersistenceOutputPort =
      productVariantPersistenceOutputPort;
  }

  public async handle(
    query: PublishedProductVariantFindQuery,
  ): Promise<PublishedProductVariant[]> {
    if (!isValidFindQuery(query)) {
      throw new ProductFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const productIds: string[] | undefined = filterUuids(
      query.filters.productIds,
    );
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (
      ids?.length === 0 ||
      productIds?.length === 0 ||
      storeIds?.length === 0
    ) {
      return [];
    }

    const productVariants: ProductVariant[] =
      await this.#productVariantPersistenceOutputPort.findMany(
        new ProductVariantFindQuery({
          filters: {
            ids,
            productIds,
            productStatuses: [ProductStatus.published],
            storeIds,
          },
          pagination: query.pagination,
        }),
      );

    const pricesByPriceSetId: Map<string, Price[]> =
      await this.#findPricesByPriceSetId(productVariants);

    return productVariants.map(
      (productVariant: ProductVariant): PublishedProductVariant =>
        this.#toPublishedProductVariant(
          productVariant,
          pricesByPriceSetId.get(productVariant.priceSetId) ?? [],
        ),
    );
  }

  async #findPricesByPriceSetId(
    productVariants: readonly ProductVariant[],
  ): Promise<Map<string, Price[]>> {
    const prices: Price[] =
      await this.#priceDirectoryOutputPort.findByPriceSets(
        productVariants.map(
          (productVariant: ProductVariant): string => productVariant.priceSetId,
        ),
      );

    const pricesByPriceSetId: Map<string, Price[]> = new Map();

    for (const price of prices) {
      const priceSetPrices: Price[] | undefined = pricesByPriceSetId.get(
        price.priceSetId,
      );

      if (priceSetPrices === undefined) {
        pricesByPriceSetId.set(price.priceSetId, [price]);
      } else {
        priceSetPrices.push(price);
      }
    }

    return pricesByPriceSetId;
  }

  #toPublishedProductVariant(
    productVariant: ProductVariant,
    prices: readonly Price[],
  ): PublishedProductVariant {
    return {
      id: productVariant.id,
      imageIds: productVariant.imageIds,
      lowestPrices: findLowestPrices(prices),
      optionValueIds: productVariant.optionValueIds,
      productId: productVariant.productId,
      storeId: productVariant.storeId,
      thumbnail: productVariant.thumbnail,
      title: productVariant.title,
    };
  }
}
