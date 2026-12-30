import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type ProductTag } from '../../domain/models/ProductTag.js';
import { ProductTagFindQuery } from '../models/ProductTagFindQuery.js';
import {
  type ProductTagPersistenceOutputPort,
  productTagPersistenceOutputPortIdentifier,
} from '../ports/ProductTagPersistenceOutputPort.js';

@QueryHandler({
  query: ProductTagFindQuery,
})
@injectable()
export class ProductTagFindQueryHandler implements CqrsQueryHandler<
  ProductTagFindQuery,
  ProductTag[]
> {
  readonly #productTagPersistenceOutputPort: ProductTagPersistenceOutputPort;

  constructor(
    @inject(productTagPersistenceOutputPortIdentifier)
    productTagPersistenceOutputPort: ProductTagPersistenceOutputPort,
  ) {
    this.#productTagPersistenceOutputPort = productTagPersistenceOutputPort;
  }

  public async handle(query: ProductTagFindQuery): Promise<ProductTag[]> {
    if (!isValidFindQuery(query, query.filters.valueLike)) {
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

    return this.#productTagPersistenceOutputPort.findMany(
      new ProductTagFindQuery({
        filters: {
          ...query.filters,
          ids,
          productIds,
          storeIds,
          value: query.filters.value?.trim(),
          valueLike: query.filters.valueLike?.trim(),
        },
        pagination: query.pagination,
      }),
    );
  }
}
