import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type UserWithEmailVerification } from '../../domain/models/UserWithEmailVerification.js';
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
  UserWithEmailVerification | null
> {
  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    private readonly userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {}

  public async handle(
    query: UserFindByOAuthIdentityQuery,
  ): Promise<UserWithEmailVerification | null> {
    return this.userPersistenceOutputPort.findByOAuthIdentity(
      query.issuer,
      query.subject,
    );
  }
}
