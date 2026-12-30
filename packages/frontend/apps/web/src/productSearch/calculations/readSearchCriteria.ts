import { parsePriceAmount } from '../../prices/calculations/parsePriceAmount.ts';
import { readPageNumber } from '../../stores/calculations/readPageNumber.ts';
import { defaultSearchCriteria } from '../data/defaultSearchCriteria.ts';
import { type SearchCriteria } from '../models/SearchCriteria.ts';
import {
  MAXIMUM_SEARCH_PAGE,
  MAXIMUM_SEARCH_TEXT_LENGTH,
} from '../models/searchLimits.ts';
import { type SearchParameters } from '../models/SearchParameters.ts';
import { type SearchSort } from '../models/SearchSort.ts';

const CURRENCY_CODE_PATTERN: RegExp = /^[a-z]{1,32}$/;

export function readSearchCriteria({
  currency,
  max,
  min,
  page,
  q,
  sort,
  store,
}: SearchParameters): SearchCriteria {
  const storeId: string = readText(store);

  return {
    currencyCode: readCurrencyCode(readText(currency)),
    maximumPrice: readPrice(readText(max)),
    minimumPrice: readPrice(readText(min)),
    page: Math.min(readPageNumber(page), MAXIMUM_SEARCH_PAGE),
    sort: readSort(readText(sort)),
    storeId: storeId === '' ? undefined : storeId,
    text: Array.from(readText(q))
      .slice(0, MAXIMUM_SEARCH_TEXT_LENGTH)
      .join('')
      .trim(),
  };
}

function readCurrencyCode(text: string): string {
  return CURRENCY_CODE_PATTERN.test(text)
    ? text
    : defaultSearchCriteria.currencyCode;
}

function readPrice(text: string): string {
  return parsePriceAmount(text) === undefined ? '' : text;
}

function readSort(text: string): SearchSort {
  return text === 'price-asc' || text === 'price-desc'
    ? text
    : defaultSearchCriteria.sort;
}

function readText(value: string | string[] | undefined): string {
  return typeof value === 'string' ? value.trim() : '';
}
