import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';
import {
  type PriceAmount,
  type ProductSearch,
  type ProductSearchPriceRange,
} from '@pimiento/backend-http';
import {
  type IndexedProductFindQuery,
  type LowestPriceFilter,
  type LowestPriceSort,
  type PriceAmount as PriceAmountMessage,
} from '@pimiento/backend-product-grpc';

export function buildGrpcIndexedProductFindQuery(
  { page, pageSize, priceRange, sort, text }: ProductSearch,
  storeIds: string[],
): IndexedProductFindQuery {
  return {
    filters: {
      ids: [],
      lowestPrice: buildLowestPriceFilter(priceRange),
      storeIds,
      text,
    },
    lowestPriceSort: buildLowestPriceSort(sort),
    pagination: {
      page: page ?? DEFAULT_PAGE,
      pageSize: pageSize ?? DEFAULT_PAGE_SIZE,
    },
  };
}

function buildLowestPriceFilter(
  priceRange: ProductSearchPriceRange | undefined,
): LowestPriceFilter | undefined {
  if (priceRange === undefined) {
    return undefined;
  }

  return {
    currencyCode: priceRange.currencyCode,
    maximum: buildPriceAmountMessage(priceRange.maximum),
    minimum: buildPriceAmountMessage(priceRange.minimum),
  };
}

function buildLowestPriceSort(
  sort: ProductSearch['sort'],
): LowestPriceSort | undefined {
  if (sort?.kind !== 'price') {
    return undefined;
  }

  return {
    currencyCode: sort.currencyCode,
    descending: sort.direction === 'desc',
  };
}

function buildPriceAmountMessage(
  amount: PriceAmount | undefined,
): PriceAmountMessage | undefined {
  if (amount === undefined) {
    return undefined;
  }

  return { decimals: amount.decimals, value: BigInt(amount.value) };
}
