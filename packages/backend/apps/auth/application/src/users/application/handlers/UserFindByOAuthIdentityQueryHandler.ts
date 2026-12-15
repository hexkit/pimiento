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
  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    private readonly userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {}

  public async handle(
    query: UserFindByOAuthIdentityQuery,
  ): Promise<UserWithCredentialVersion | null> {
    return this.userPersistenceOutputPort.findByOAuthIdentity(
      query.issuer,
      query.subject,
    );
  }
}
