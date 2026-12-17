import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';
import { UserFindByOAuthIdentityQuery } from '../models/UserFindByOAuthIdentityQuery.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@QueryHandler({
  query: UserFindByOAuthIdentityQuery,
})
@injectable()
export class UserFindByOAuthIdentityQueryHandler implements CqrsQueryHandler<
  UserFindByOAuthIdentityQuery,
  UserWithCredentialVersion | null
> {
  readonly #userPersistenceOutputPort: UserPersistenceOutputPort;

  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {
    this.#userPersistenceOutputPort = userPersistenceOutputPort;
  }

  public async handle(
    query: UserFindByOAuthIdentityQuery,
  ): Promise<UserWithCredentialVersion | null> {
    return this.#userPersistenceOutputPort.findByOAuthIdentity(
      query.issuer,
      query.subject,
    );
  }
}
