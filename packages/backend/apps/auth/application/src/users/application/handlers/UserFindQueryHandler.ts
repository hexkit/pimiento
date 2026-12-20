import {
  type CqrsQueryHandler,
  QueryHandler,
} from '@inversifyjs/framework-cqrs';
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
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

    if (query.id !== undefined && !this.#userService.isValidId(query.id)) {
      return [];
    }

    const ids: readonly string[] | undefined = this.#normalizeIds(query.ids);

    if (ids !== undefined && ids.length === 0) {
      return [];
    }

    const page: number = query.page ?? DEFAULT_PAGE;
    const pageSize: number = query.pageSize ?? DEFAULT_PAGE_SIZE;

    return this.#userPersistenceOutputPort.find({
      email: this.#normalizeEmail(query.email),
      emailLike: this.#normalizeEmail(query.emailLike),
      id: query.id,
      ids,
      limit: pageSize,
      offset: (page - 1) * pageSize,
    });
  }

  #normalizeIds(
    ids: readonly string[] | undefined,
  ): readonly string[] | undefined {
    if (ids === undefined || ids.length === 0) {
      return undefined;
    }

    return ids
      .filter((id: string): boolean => this.#userService.isValidId(id))
      .map((id: string): string => id.toLowerCase());
  }

  #normalizeEmail(email: string | undefined): string | undefined {
    return email === undefined
      ? undefined
      : this.#userService.normalizeEmail(email);
  }
}
