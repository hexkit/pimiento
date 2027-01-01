import {
  QueryHandler,
  type CqrsQueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { isValidFindQuery } from '../../../finds/application/calculations/isValidFindQuery.js';
import { FulfillmentFindQueryInvalidError } from '../../../finds/application/models/FulfillmentFindQueryInvalidError.js';
import { filterUuids } from '../../../uuid/domain/calculations/filterUuids.js';
import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { FulfillmentSetFindQuery } from '../models/FulfillmentSetFindQuery.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../ports/FulfillmentSetPersistenceOutputPort.js';

@QueryHandler({
  query: FulfillmentSetFindQuery,
})
@injectable()
export class FulfillmentSetFindQueryHandler implements CqrsQueryHandler<
  FulfillmentSetFindQuery,
  FulfillmentSet[]
> {
  readonly #fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort;

  constructor(
    @inject(fulfillmentSetPersistenceOutputPortIdentifier)
    fulfillmentSetPersistenceOutputPort: FulfillmentSetPersistenceOutputPort,
  ) {
    this.#fulfillmentSetPersistenceOutputPort =
      fulfillmentSetPersistenceOutputPort;
  }

  public async handle(
    query: FulfillmentSetFindQuery,
  ): Promise<FulfillmentSet[]> {
    if (!isValidFindQuery(query)) {
      throw new FulfillmentFindQueryInvalidError();
    }

    const ids: string[] | undefined = filterUuids(query.filters.ids);
    const stockLocationIds: string[] | undefined = filterUuids(
      query.filters.stockLocationIds,
    );
    const storeIds: string[] | undefined = filterUuids(query.filters.storeIds);

    if (
      ids?.length === 0 ||
      stockLocationIds?.length === 0 ||
      storeIds?.length === 0
    ) {
      return [];
    }

    return this.#fulfillmentSetPersistenceOutputPort.findMany(
      new FulfillmentSetFindQuery({
        filters: {
          ...query.filters,
          ids,
          nameLike: query.filters.nameLike?.trim(),
          stockLocationIds,
          storeIds,
        },
        pagination: query.pagination,
      }),
    );
  }
}
