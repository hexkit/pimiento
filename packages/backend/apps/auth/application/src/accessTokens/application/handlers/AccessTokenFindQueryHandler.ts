import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { AccessTokenFindQuery } from '../models/AccessTokenFindQuery.js';
import { type AccessTokenRecord } from '../models/AccessTokenRecord.js';
import {
  type AccessTokenPersistenceOutputPort,
  accessTokenPersistenceOutputPortIdentifier,
} from '../ports/AccessTokenPersistenceOutputPort.js';

@QueryHandler({
  query: AccessTokenFindQuery,
})
@injectable()
export class AccessTokenFindQueryHandler implements CqrsQueryHandler<
  AccessTokenFindQuery,
  AccessTokenRecord[]
> {
  readonly #accessTokenPersistenceOutputPort: AccessTokenPersistenceOutputPort;

  constructor(
    @inject(accessTokenPersistenceOutputPortIdentifier)
    accessTokenPersistenceOutputPort: AccessTokenPersistenceOutputPort,
  ) {
    this.#accessTokenPersistenceOutputPort = accessTokenPersistenceOutputPort;
  }

  public async handle(
    query: AccessTokenFindQuery,
  ): Promise<AccessTokenRecord[]> {
    return this.#accessTokenPersistenceOutputPort.findMany(query);
  }
}
