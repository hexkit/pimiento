import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type ProductOption } from '../../domain/models/ProductOption.js';
import { ProductOptionFindQuery } from '../models/ProductOptionFindQuery.js';
import {
  type ProductOptionPersistenceOutputPort,
  productOptionPersistenceOutputPortIdentifier,
} from '../ports/ProductOptionPersistenceOutputPort.js';

@QueryHandler({
  query: ProductOptionFindQuery,
})
@injectable()
export class ProductOptionFindQueryHandler implements CqrsQueryHandler<
  ProductOptionFindQuery,
  ProductOption[]
> {
  readonly #productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort;

  constructor(
    @inject(productOptionPersistenceOutputPortIdentifier)
    productOptionPersistenceOutputPort: ProductOptionPersistenceOutputPort,
  ) {
    this.#productOptionPersistenceOutputPort =
      productOptionPersistenceOutputPort;
  }

  public async handle(query: ProductOptionFindQuery): Promise<ProductOption[]> {
    if (!isValidFindQuery(query, query.filters.titleLike)) {
      throw new ProductFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#productOptionPersistenceOutputPort.findMany(
      new ProductOptionFindQuery({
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
