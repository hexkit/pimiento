import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { StoreService } from '../../../stores/domain/services/StoreService.js';
import { UserEntityRefService } from '../../../userEntityRefs/domain/services/UserEntityRefService.js';
import { type StoreManager } from '../../domain/models/StoreManager.js';
import { StoreManagerFindQuery } from '../models/StoreManagerFindQuery.js';
import {
  type StoreManagerPersistenceOutputPort,
  storeManagerPersistenceOutputPortIdentifier,
} from '../ports/StoreManagerPersistenceOutputPort.js';

@QueryHandler({
  query: StoreManagerFindQuery,
})
@injectable()
export class StoreManagerFindQueryHandler implements CqrsQueryHandler<
  StoreManagerFindQuery,
  StoreManager[]
> {
  readonly #storeService: StoreService = new StoreService();
  readonly #userEntityRefService: UserEntityRefService =
    new UserEntityRefService();
  readonly #storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort;

  constructor(
    @inject(storeManagerPersistenceOutputPortIdentifier)
    storeManagerPersistenceOutputPort: StoreManagerPersistenceOutputPort,
  ) {
    this.#storeManagerPersistenceOutputPort = storeManagerPersistenceOutputPort;
  }

  public async handle(query: StoreManagerFindQuery): Promise<StoreManager[]> {
    const storeIds: string[] | undefined =
      query.filters.storeIds === undefined
        ? undefined
        : this.#storeService.normalizeIds(query.filters.storeIds);
    const userIds: string[] | undefined =
      query.filters.userIds === undefined
        ? undefined
        : this.#userEntityRefService.normalizeIds(query.filters.userIds);

    if (storeIds?.length === 0 || userIds?.length === 0) {
      return [];
    }

    return this.#storeManagerPersistenceOutputPort.findMany(
      new StoreManagerFindQuery({ filters: { storeIds, userIds } }),
    );
  }
}
