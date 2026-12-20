import 'reflect-metadata';

import { MAX_PAGE_SIZE } from '@pimiento/backend-common';
import { injectable } from 'inversify';

import { type UserFindQuery } from '../models/UserFindQuery.js';
import { UserFindQueryInvalidError } from '../models/UserFindQueryInvalidError.js';

const MAXIMUM_IDS: number = 50;
const MINIMUM_LIKE_CODE_POINTS: number = 3;
const MINIMUM_NATURAL_NUMBER: number = 1;

@injectable()
export class UserFindQueryValidator {
  public validate(query: UserFindQuery): void {
    if (
      !this.#isValidIds(query.ids) ||
      !this.#isValidLike(query.emailLike) ||
      !this.#isValidPage(query.page) ||
      !this.#isValidPageSize(query.pageSize)
    ) {
      throw new UserFindQueryInvalidError();
    }
  }

  #isNaturalNumber(value: number): boolean {
    return Number.isSafeInteger(value) && value >= MINIMUM_NATURAL_NUMBER;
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

  #isValidPage(page: number | undefined): boolean {
    return page === undefined || this.#isNaturalNumber(page);
  }

  #isValidPageSize(pageSize: number | undefined): boolean {
    return (
      pageSize === undefined ||
      (this.#isNaturalNumber(pageSize) && pageSize <= MAX_PAGE_SIZE)
    );
  }
}
