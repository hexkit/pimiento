import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type ProductCategory } from '../../domain/models/ProductCategory.js';
import { ProductCategoryFindQuery } from '../models/ProductCategoryFindQuery.js';
import {
  type ProductCategoryPersistenceOutputPort,
  productCategoryPersistenceOutputPortIdentifier,
} from '../ports/ProductCategoryPersistenceOutputPort.js';

@QueryHandler({
  query: ProductCategoryFindQuery,
})
@injectable()
export class ProductCategoryFindQueryHandler implements CqrsQueryHandler<
  ProductCategoryFindQuery,
  ProductCategory[]
> {
  readonly #productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort;

  constructor(
    @inject(productCategoryPersistenceOutputPortIdentifier)
    productCategoryPersistenceOutputPort: ProductCategoryPersistenceOutputPort,
  ) {
    this.#productCategoryPersistenceOutputPort =
      productCategoryPersistenceOutputPort;
  }

  public async handle(
    query: ProductCategoryFindQuery,
  ): Promise<ProductCategory[]> {
    if (!isValidFindQuery(query, query.filters.nameLike)) {
      throw new ProductFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#productCategoryPersistenceOutputPort.findMany(
      new ProductCategoryFindQuery({
        filters: {
          ...query.filters,
          ids,
          nameLike: query.filters.nameLike?.trim(),
          storeIds,
        },
        pagination: query.pagination,
      }),
    );
  }
}
