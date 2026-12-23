import { MAX_PAGE_SIZE } from '@pimiento/backend-common';

import { type NameSearch } from '../models/NameSearch.js';
import { isValidPageRequest } from './isValidPageRequest.js';

const MINIMUM_NAME_LIKE_CODE_POINTS: number = 3;

function isValidIds(ids: readonly string[] | undefined): boolean {
  return ids === undefined || ids.length <= MAX_PAGE_SIZE;
}

function isValidNameLike(nameLike: string | undefined): boolean {
  return (
    nameLike === undefined ||
    Array.from(nameLike.trim()).length >= MINIMUM_NAME_LIKE_CODE_POINTS
  );
}

export function isValidNameSearch(search: NameSearch): boolean {
  return (
    isValidIds(search.ids) &&
    isValidNameLike(search.nameLike) &&
    isValidPageRequest(search)
  );
}
