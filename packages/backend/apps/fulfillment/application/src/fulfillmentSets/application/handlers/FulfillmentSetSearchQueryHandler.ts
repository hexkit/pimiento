import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { buildSearchWindow } from '../../../searches/application/calculations/buildSearchWindow.js';
import { isValidNameSearch } from '../../../searches/application/calculations/isValidNameSearch.js';
import { FulfillmentSearchQueryInvalidError } from '../../../searches/application/models/FulfillmentSearchQueryInvalidError.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type FulfillmentSet } from '../../domain/models/FulfillmentSet.js';
import { FulfillmentSetSearchQuery } from '../models/FulfillmentSetSearchQuery.js';
import {
  type FulfillmentSetPersistenceOutputPort,
  fulfillmentSetPersistenceOutputPortIdentifier,
} from '../ports/FulfillmentSetPersistenceOutputPort.js';

@QueryHandler({
  query: FulfillmentSetSearchQuery,
})
@injectable()
export class FulfillmentSetSearchQueryHandler implements CqrsQueryHandler<
  FulfillmentSetSearchQuery,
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
    query: FulfillmentSetSearchQuery,
  ): Promise<FulfillmentSet[]> {
    if (!isValidNameSearch(query)) {
      throw new FulfillmentSearchQueryInvalidError();
    }

    if (!isUuid(query.storeId)) {
      return [];
    }

    return this.#fulfillmentSetPersistenceOutputPort.search({
      ...buildSearchWindow(query),
      nameLike: query.nameLike.trim(),
      storeId: query.storeId,
    });
  }
}
