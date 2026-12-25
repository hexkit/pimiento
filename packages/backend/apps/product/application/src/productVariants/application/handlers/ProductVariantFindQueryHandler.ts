import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type ProductVariant } from '../../domain/models/ProductVariant.js';
import { ProductVariantFindQuery } from '../models/ProductVariantFindQuery.js';
import {
  type ProductVariantPersistenceOutputPort,
  productVariantPersistenceOutputPortIdentifier,
} from '../ports/ProductVariantPersistenceOutputPort.js';

@QueryHandler({
  query: ProductVariantFindQuery,
})
@injectable()
export class ProductVariantFindQueryHandler implements CqrsQueryHandler<
  ProductVariantFindQuery,
  ProductVariant[]
> {
  readonly #productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort;

  constructor(
    @inject(productVariantPersistenceOutputPortIdentifier)
    productVariantPersistenceOutputPort: ProductVariantPersistenceOutputPort,
  ) {
    this.#productVariantPersistenceOutputPort =
      productVariantPersistenceOutputPort;
  }

  public async handle(
    query: ProductVariantFindQuery,
  ): Promise<ProductVariant[]> {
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

    return this.#productVariantPersistenceOutputPort.findMany(
      new ProductVariantFindQuery({
        filters: {
          ...query.filters,
          ids,
          productIds,
          storeIds,
        },
        pagination: query.pagination,
      }),
    );
  }
}
