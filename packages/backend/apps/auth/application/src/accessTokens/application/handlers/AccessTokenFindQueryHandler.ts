import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { AccessTokenService } from '../../domain/services/AccessTokenService.js';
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
  AccessTokenRecord | null
> {
  readonly #accessTokenService: AccessTokenService = new AccessTokenService();
  readonly #accessTokenPersistenceOutputPort: AccessTokenPersistenceOutputPort;

  constructor(
    @inject(accessTokenPersistenceOutputPortIdentifier)
    accessTokenPersistenceOutputPort: AccessTokenPersistenceOutputPort,
  ) {
    this.#accessTokenPersistenceOutputPort = accessTokenPersistenceOutputPort;
  }

  public async handle(
    query: AccessTokenFindQuery,
  ): Promise<AccessTokenRecord | null> {
    if (!this.#accessTokenService.isWellFormedToken(query.token)) {
      return null;
    }

    return this.#accessTokenPersistenceOutputPort.find(
      this.#accessTokenService.hashToken(query.token),
    );
  }
}
