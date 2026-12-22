import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '@pimiento/backend-common';

import { type NameSearch } from '../models/NameSearch.js';
import { type SearchWindow } from '../models/SearchWindow.js';

export function buildSearchWindow(search: NameSearch): SearchWindow {
  const page: number = search.page ?? DEFAULT_PAGE;
  const pageSize: number = search.pageSize ?? DEFAULT_PAGE_SIZE;

  return {
    limit: pageSize,
    offset: (page - 1) * pageSize,
  };
}
