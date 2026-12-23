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
import { UserFindQueryValidator } from '../services/UserFindQueryValidator.js';

@QueryHandler({
  query: UserFindQuery,
})
@injectable()
export class UserFindQueryHandler implements CqrsQueryHandler<
  UserFindQuery,
  UserWithCredentialVersion[]
> {
  readonly #userService: UserService = new UserService();
  readonly #userPersistenceOutputPort: UserPersistenceOutputPort;
  readonly #userFindQueryValidator: UserFindQueryValidator;

  constructor(
    @inject(userPersistenceOutputPortIdentifier)
    userPersistenceOutputPort: UserPersistenceOutputPort,
    @inject(UserFindQueryValidator)
    userFindQueryValidator: UserFindQueryValidator,
  ) {
    this.#userPersistenceOutputPort = userPersistenceOutputPort;
    this.#userFindQueryValidator = userFindQueryValidator;
  }

  public async handle(
    query: UserFindQuery,
  ): Promise<UserWithCredentialVersion[]> {
    this.#userFindQueryValidator.validate(query);

    const ids: string[] | undefined = this.#normalizeIds(query.filters.ids);

    if (ids?.length === 0) {
      return [];
    }

    return this.#userPersistenceOutputPort.findMany(
      new UserFindQuery({
        filters: {
          email: this.#normalizeEmail(query.filters.email),
          emailLike: this.#normalizeEmail(query.filters.emailLike),
          ids,
          oauthIdentity: query.filters.oauthIdentity,
        },
        pagination: query.pagination,
      }),
    );
  }

  #normalizeIds(ids: readonly string[] | undefined): string[] | undefined {
    return ids
      ?.filter((id: string): boolean => this.#userService.isValidId(id))
      .map((id: string): string => this.#userService.normalizeId(id));
  }

  #normalizeEmail(email: string | undefined): string | undefined {
    return email === undefined
      ? undefined
      : this.#userService.normalizeEmail(email);
  }
}
