import 'server-only';

import { type HttpApiResult } from '../models/HttpApiResult.ts';

interface HttpApiPage<TItem> {
  hasNextPage?: boolean;
  items: TItem[];
}

const FIRST_PAGE: number = 1;
const MAXIMUM_PAGE_SIZE: number = 50;

export async function readEveryHttpApiPage<TItem>(
  readPage: (
    page: number,
    pageSize: number,
  ) => Promise<HttpApiResult<HttpApiPage<TItem>>>,
): Promise<HttpApiResult<TItem[]>> {
  const items: TItem[] = [];
  let page: number = FIRST_PAGE;
  let hasNextPage: boolean = true;

  while (hasNextPage) {
    const result: HttpApiResult<HttpApiPage<TItem>> = await readPage(
      page,
      MAXIMUM_PAGE_SIZE,
    );

    if (!result.isSuccess) {
      return result;
    }

    items.push(...result.value.items);
    hasNextPage =
      result.value.hasNextPage ??
      result.value.items.length === MAXIMUM_PAGE_SIZE;
    page += 1;
  }

  return { isSuccess: true, value: items };
}
