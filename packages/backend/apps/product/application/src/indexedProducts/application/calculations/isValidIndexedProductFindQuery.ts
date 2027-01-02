import { isValidPagination } from '@pimiento/backend-common';

import { type PriceAmount } from '../../../prices/domain/models/PriceAmount.js';
import { type IndexedProductFindQuery } from '../models/IndexedProductFindQuery.js';

const MAXIMUM_DECIMALS: number = 8;
const MAXIMUM_REACHABLE_PRODUCTS: number = 10000;
const MAXIMUM_TEXT_CODE_POINTS: number = 200;

function isValidPriceLimit(limit: PriceAmount | undefined): boolean {
  return (
    limit === undefined ||
    (limit.value >= 0n &&
      Number.isInteger(limit.decimals) &&
      limit.decimals >= 0 &&
      limit.decimals <= MAXIMUM_DECIMALS)
  );
}

export function isValidIndexedProductFindQuery({
  filters,
  pagination,
}: IndexedProductFindQuery): boolean {
  return (
    isValidPagination(pagination) &&
    pagination.page * pagination.pageSize <= MAXIMUM_REACHABLE_PRODUCTS &&
    Array.from(filters.text ?? '').length <= MAXIMUM_TEXT_CODE_POINTS &&
    isValidPriceLimit(filters.lowestPrice?.maximum) &&
    isValidPriceLimit(filters.lowestPrice?.minimum)
  );
}
