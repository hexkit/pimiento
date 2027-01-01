import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type StockLocation } from '../../domain/models/StockLocation.js';
import { StockLocationFindQuery } from '../models/StockLocationFindQuery.js';
import {
  type StockLocationPersistenceOutputPort,
  stockLocationPersistenceOutputPortIdentifier,
} from '../ports/StockLocationPersistenceOutputPort.js';

@QueryHandler({
  query: StockLocationFindQuery,
})
@injectable()
export class StockLocationFindQueryHandler implements CqrsQueryHandler<
  StockLocationFindQuery,
  StockLocation[]
> {
  readonly #stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort;

  constructor(
    @inject(stockLocationPersistenceOutputPortIdentifier)
    stockLocationPersistenceOutputPort: StockLocationPersistenceOutputPort,
  ) {
    this.#stockLocationPersistenceOutputPort =
      stockLocationPersistenceOutputPort;
  }

  public async handle(query: StockLocationFindQuery): Promise<StockLocation[]> {
    if (!isValidFindQuery(query)) {
      throw new FulfillmentFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (ids?.length === 0 || storeIds?.length === 0) {
      return [];
    }

    return this.#stockLocationPersistenceOutputPort.findMany(
      new StockLocationFindQuery({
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
