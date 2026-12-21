import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import { inject, injectable } from 'inversify';

import { type Store } from '../../domain/models/Store.js';
import { StoreSearchQuery } from '../models/StoreSearchQuery.js';
import {
  type StorePersistenceOutputPort,
  storePersistenceOutputPortIdentifier,
} from '../ports/StorePersistenceOutputPort.js';
import { StoreSearchQueryValidator } from '../services/StoreSearchQueryValidator.js';

@QueryHandler({
  query: StoreSearchQuery,
})
@injectable()
export class StoreSearchQueryHandler implements CqrsQueryHandler<
  StoreSearchQuery,
  Store[]
> {
  readonly #storePersistenceOutputPort: StorePersistenceOutputPort;
  readonly #storeSearchQueryValidator: StoreSearchQueryValidator;

  constructor(
    @inject(storePersistenceOutputPortIdentifier)
    storePersistenceOutputPort: StorePersistenceOutputPort,
    @inject(StoreSearchQueryValidator)
    storeSearchQueryValidator: StoreSearchQueryValidator,
  ) {
    this.#storePersistenceOutputPort = storePersistenceOutputPort;
    this.#storeSearchQueryValidator = storeSearchQueryValidator;
  }

  public async handle(query: StoreSearchQuery): Promise<Store[]> {
    this.#storeSearchQueryValidator.validate(query);

    const page: number = query.page ?? DEFAULT_PAGE;
    const pageSize: number = query.pageSize ?? DEFAULT_PAGE_SIZE;

    return this.#storePersistenceOutputPort.search({
      limit: pageSize,
      nameLike: query.nameLike?.trim(),
      offset: (page - 1) * pageSize,
    });
  }
}
