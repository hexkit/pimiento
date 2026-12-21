import 'reflect-metadata';

import { MAX_PAGE_SIZE } from '@pimiento/backend-common';
import { injectable } from 'inversify';

import { type StoreSearchQuery } from '../models/StoreSearchQuery.js';
import { StoreSearchQueryInvalidError } from '../models/StoreSearchQueryInvalidError.js';

const MINIMUM_LIKE_CODE_POINTS: number = 3;
const MINIMUM_NATURAL_NUMBER: number = 1;

@injectable()
export class StoreSearchQueryValidator {
  public validate(query: StoreSearchQuery): void {
    if (
      !this.#isValidLike(query.nameLike) ||
      !this.#isValidPage(query.page) ||
      !this.#isValidPageSize(query.pageSize)
    ) {
      throw new StoreSearchQueryInvalidError();
    }
  }

  #isNaturalNumber(value: number): boolean {
    return Number.isSafeInteger(value) && value >= MINIMUM_NATURAL_NUMBER;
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
