import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { inject, injectable } from 'inversify';

import { type UserWithCredentialVersion } from '../../domain/models/UserWithCredentialVersion.js';
import { UserService } from '../../domain/services/UserService.js';
import { UserFindQuery } from '../models/UserFindQuery.js';
import {
  type UserPersistenceOutputPort,
  userPersistenceOutputPortIdentifier,
} from '../ports/UserPersistenceOutputPort.js';

@QueryHandler({
  query: UserFindQuery,
})
@injectable()
export class UserFindQueryHandler implements CqrsQueryHandler<
  UserFindQuery,
  UserWithCredentialVersion | null
> {
  readonly #userService: UserService = new UserService();
  readonly #userPersistenceOutputPort: UserPersistenceOutputPort;

  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    userPersistenceOutputPort: UserPersistenceOutputPort,
  ) {
    this.#userPersistenceOutputPort = userPersistenceOutputPort;
  }

  public async handle(
    query: UserFindQuery,
  ): Promise<UserWithCredentialVersion | null> {
    const email: string | undefined =
      query.email === undefined
        ? undefined
        : this.#userService.normalizeEmail(query.email);

    if (query.id === undefined) {
      if (email === undefined) {
        return null;
      }

      return this.#userPersistenceOutputPort.findByEmail(email);
    }

    if (!this.#userService.isValidId(query.id)) {
      return null;
    }

    const user: UserWithCredentialVersion | null =
      await this.#userPersistenceOutputPort.findById(query.id);

    if (user === null || (email !== undefined && user.email !== email)) {
      return null;
    }

    return user;
  }
}
