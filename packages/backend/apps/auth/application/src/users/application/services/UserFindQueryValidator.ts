import 'reflect-metadata';

import { isValidPagination } from '@pimiento/backend-common';
import { injectable } from 'inversify';

import { type UserFindQuery } from '../models/UserFindQuery.js';
import { UserFindQueryInvalidError } from '../models/UserFindQueryInvalidError.js';

const MAXIMUM_IDS: number = 50;
const MINIMUM_LIKE_CODE_POINTS: number = 3;

@injectable()
export class UserFindQueryValidator {
  public validate(query: UserFindQuery): void {
    if (
      !this.#isValidIds(query.filters.ids) ||
      !this.#isValidLike(query.filters.emailLike) ||
      (query.pagination !== undefined && !isValidPagination(query.pagination))
    ) {
      throw new UserFindQueryInvalidError();
    }
  }

  #isValidIds(ids: readonly string[] | undefined): boolean {
    return ids === undefined || ids.length <= MAXIMUM_IDS;
  }

  #isValidLike(like: string | undefined): boolean {
    return (
      like === undefined ||
      Array.from(like.trim()).length >= MINIMUM_LIKE_CODE_POINTS
    );
  }
}
