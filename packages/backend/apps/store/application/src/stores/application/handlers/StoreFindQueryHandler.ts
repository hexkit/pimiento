import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type Store } from '../../domain/models/Store.js';
import { StoreService } from '../../domain/services/StoreService.js';
import { StoreFindQuery } from '../models/StoreFindQuery.js';
import {
  type StorePersistenceOutputPort,
  storePersistenceOutputPortIdentifier,
} from '../ports/StorePersistenceOutputPort.js';
import { StoreFindQueryValidator } from '../services/StoreFindQueryValidator.js';

@QueryHandler({
  query: StoreFindQuery,
})
@injectable()
export class StoreFindQueryHandler implements CqrsQueryHandler<
  StoreFindQuery,
  Store[]
> {
  readonly #storeService: StoreService = new StoreService();
  readonly #storeFindQueryValidator: StoreFindQueryValidator;
  readonly #storePersistenceOutputPort: StorePersistenceOutputPort;

  constructor(
    @inject(storePersistenceOutputPortIdentifier)
    storePersistenceOutputPort: StorePersistenceOutputPort,
    @inject(StoreFindQueryValidator)
    storeFindQueryValidator: StoreFindQueryValidator,
  ) {
    this.#storeFindQueryValidator = storeFindQueryValidator;
    this.#storePersistenceOutputPort = storePersistenceOutputPort;
  }

  public async handle(query: StoreFindQuery): Promise<Store[]> {
    this.#storeFindQueryValidator.validate(query);

    const ids: string[] | undefined =
      query.filters.ids === undefined
        ? undefined
        : this.#normalizeIds(query.filters.ids);

    if (ids?.length === 0) {
      return [];
    }

    return this.#storePersistenceOutputPort.findMany(
      new StoreFindQuery({
        filters: {
          ids,
          nameLike: query.filters.nameLike?.trim(),
        },
        pagination: query.pagination,
      }),
    );
  }

  #normalizeIds(ids: readonly string[]): string[] {
    const normalizedIds: Set<string> = new Set();

    for (const id of ids) {
      const normalizedId: string | undefined =
        this.#storeService.normalizeId(id);

      if (normalizedId !== undefined) {
        normalizedIds.add(normalizedId);
      }
    }

    return [...normalizedIds];
  }
}
