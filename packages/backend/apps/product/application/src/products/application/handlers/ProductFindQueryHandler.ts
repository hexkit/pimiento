import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type Product } from '../../domain/models/Product.js';
import { ProductFindQuery } from '../models/ProductFindQuery.js';
import {
  type ProductPersistenceOutputPort,
  productPersistenceOutputPortIdentifier,
} from '../ports/ProductPersistenceOutputPort.js';

@QueryHandler({
  query: ProductFindQuery,
})
@injectable()
export class ProductFindQueryHandler implements CqrsQueryHandler<
  ProductFindQuery,
  Product[]
> {
  readonly #productPersistenceOutputPort: ProductPersistenceOutputPort;

  constructor(
    @inject(productPersistenceOutputPortIdentifier)
    productPersistenceOutputPort: ProductPersistenceOutputPort,
  ) {
    this.#productPersistenceOutputPort = productPersistenceOutputPort;
  }

  public async handle(query: ProductFindQuery): Promise<Product[]> {
    if (!isValidFindQuery(query, query.filters.titleLike)) {
      throw new ProductFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#productPersistenceOutputPort.findMany(
      new ProductFindQuery({
        filters: {
          ...query.filters,
          ids,
          storeIds,
          titleLike: query.filters.titleLike?.trim(),
        },
        pagination: query.pagination,
      }),
    );
  }
}
