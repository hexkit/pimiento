import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type User } from '../../domain/models/User.js';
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
  User | null
> {
  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    private readonly userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {}

  public async handle(
    query: UserFindByOAuthIdentityQuery,
  ): Promise<User | null> {
    return this.userPersistenceOutputPort.findByOAuthIdentity(
      query.issuer,
      query.subject,
    );
  }
}
