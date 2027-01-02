import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { ProductOptionFindQuery } from '../../../productOptions/application/models/ProductOptionFindQuery.js';
import {
  type ProductOptionPersistenceOutputPort,
  productOptionPersistenceOutputPortIdentifier,
} from '../../../productOptions/application/ports/ProductOptionPersistenceOutputPort.js';
import { type ProductOption } from '../../../productOptions/domain/models/ProductOption.js';
import { type ProductOptionValue } from '../../../productOptions/domain/models/ProductOptionValue.js';
import { ProductFindQuery } from '../../../products/application/models/ProductFindQuery.js';
import {
  type ProductPersistenceOutputPort,
  productPersistenceOutputPortIdentifier,
} from '../../../products/application/ports/ProductPersistenceOutputPort.js';
import { type Product } from '../../../products/domain/models/Product.js';
import { type ProductOptionSelection } from '../../../products/domain/models/ProductOptionSelection.js';
import { ProductStatus } from '../../../products/domain/models/ProductStatus.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type PublishedProduct } from '../../domain/models/PublishedProduct.js';
import { type PublishedProductOption } from '../../domain/models/PublishedProductOption.js';
import { isValidPublishedProductFindQuery } from '../calculations/isValidPublishedProductFindQuery.js';
import { PublishedProductFindQuery } from '../models/PublishedProductFindQuery.js';

@QueryHandler({
  query: PublishedProductFindQuery,
})
@injectable()
export class PublishedProductFindQueryHandler implements CqrsQueryHandler<
  PublishedProductFindQuery,
  PublishedProduct[]
> {
  readonly #productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort;
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;

  constructor(
    @inject(productOptionPersistenceOutputPortIdentifier)
    productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort,
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
  ) {
    this.#productOptionPersistenceOutputPort =
      productOptionPersistenceOutputPort;
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
  }

  public async handle(
    query: PublishedProductFindQuery,
  ): Promise<PublishedProduct[]> {
    if (!isValidPublishedProductFindQuery(query)) {
      throw new ProductFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    const products: Product[] =
      await this.#productPersistenceOutputPort.findMany(
        new ProductFindQuery({
          filters: { ids, statuses: [ProductStatus.published], storeIds },
          pagination: query.pagination,
        }),
      );

    const productOptionById: Map<string, ProductOption> =
      await this.#findProductOptionById(products);

    return products.map((product: Product): PublishedProduct =>
      this.#toPublishedProduct(product, productOptionById),
    );
  }

  async #findProductOptionById(
    products: readonly Product[],
  ): Promise<Map<string, ProductOption>> {
    const ids: Set<string> = new Set(
      products.flatMap((product: Product): string[] =>
        product.options.map(
          (selection: ProductOptionSelection): string => selection.optionId,
        ),
      ),
    );

    if (ids.size === 0) {
      return new Map();
    }

    const productOptions: ProductOption[] =
      await this.#productOptionPersistenceOutputPort.findMany(
        new ProductOptionFindQuery({ filters: { ids: [...ids] } }),
      );

    return new Map(
      productOptions.map((productOption: ProductOption) => [
        productOption.id,
        productOption,
      ]),
    );
  }

  #toPublishedProduct(
    product: Product,
    productOptionById: ReadonlyMap<string, ProductOption>,
  ): PublishedProduct {
    return {
      description: product.description,
      handle: product.handle,
      id: product.id,
      images: product.images,
      isShippable: product.shippingProfileId !== null,
      options: product.options.flatMap(
        (selection: ProductOptionSelection): PublishedProductOption[] => {
          const productOption: ProductOption | undefined =
            productOptionById.get(selection.optionId);

          return productOption === undefined
            ? []
            : [this.#toPublishedProductOption(productOption, selection)];
        },
      ),
      storeId: product.storeId,
      subtitle: product.subtitle,
      thumbnail: product.thumbnail,
      title: product.title,
    };
  }

  #toPublishedProductOption(
    productOption: ProductOption,
    selection: ProductOptionSelection,
  ): PublishedProductOption {
    const offeredValueIds: Set<string> = new Set(selection.valueIds);

    return {
      id: productOption.id,
      title: productOption.title,
      values: productOption.values.filter(
        (value: ProductOptionValue): boolean => offeredValueIds.has(value.id),
      ),
    };
  }
}
