import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { ProductFindQueryInvalidError } from '../../../finds/application/models/ProductFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type ProductType } from '../../domain/models/ProductType.js';
import { ProductTypeFindQuery } from '../models/ProductTypeFindQuery.js';
import {
  type ProductTypePersistenceOutputPort,
  productTypePersistenceOutputPortIdentifier,
} from '../ports/ProductTypePersistenceOutputPort.js';

@QueryHandler({
  query: ProductTypeFindQuery,
})
@injectable()
export class ProductTypeFindQueryHandler implements CqrsQueryHandler<
  ProductTypeFindQuery,
  ProductType[]
> {
  readonly #productTypePersistenceOutputPort: ProductTypePersistenceOutputPort;

  constructor(
    @inject(productTypePersistenceOutputPortIdentifier)
    productTypePersistenceOutputPort: ProductTypePersistenceOutputPort,
  ) {
    this.#productTypePersistenceOutputPort = productTypePersistenceOutputPort;
  }

  public async handle(query: ProductTypeFindQuery): Promise<ProductType[]> {
    if (!isValidFindQuery(query, query.filters.valueLike)) {
      throw new ProductFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#productTypePersistenceOutputPort.findMany(
      new ProductTypeFindQuery({
        filters: {
          ...query.filters,
          ids,
          storeIds,
          valueLike: query.filters.valueLike?.trim(),
        },
        pagination: query.pagination,
      }),
    );
  }
}
