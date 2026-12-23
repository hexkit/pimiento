import 'reflect-metadata';

import { isValidPagination } from '@pimiento/backend-common';
import { injectable } from 'inversify';

import { type StoreFindQuery } from '../models/StoreFindQuery.js';
import { StoreFindQueryInvalidError } from '../models/StoreFindQueryInvalidError.js';

const MINIMUM_LIKE_CODE_POINTS: number = 3;

@injectable()
export class StoreFindQueryValidator {
  public validate(query: StoreFindQuery): void {
    if (
      !this.#isValidLike(query.filters.nameLike) ||
      (query.pagination !== undefined && !isValidPagination(query.pagination))
    ) {
      throw new StoreFindQueryInvalidError();
    }
  }

  #isValidLike(like: string | undefined): boolean {
    return (
      like === undefined ||
      Array.from(like.trim()).length >= MINIMUM_LIKE_CODE_POINTS
    );
  }
}
