import { useEffect, useState } from 'react';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readSearchText } from '../calculations/readSearchText.ts';
import { runSearch } from '../calculations/runSearch.ts';
import { type ItemPage } from '../models/ItemPage.ts';
import { LIVE_SEARCH_DELAY_MILLISECONDS } from '../models/liveSearchLimits.ts';
import { type PagedLiveSearchOutcome } from '../models/PagedLiveSearchOutcome.ts';

export interface PagedLiveSearch<TItem> {
  isSearching: boolean;
  outcome: PagedLiveSearchOutcome<TItem> | undefined;
  setPage: (page: number) => void;
  setValue: (value: string) => void;
}

interface PagedLiveSearchCriteria {
  page: number;
  text: string | undefined;
}

const FIRST_PAGE: number = 1;
const NO_DELAY_MILLISECONDS: number = 0;

/** Lists every item, one page at a time, until a text is typed. */
export function usePagedLiveSearch<TItem>(
  search: (
    text: string | undefined,
    page: number,
  ) => Promise<HttpApiResult<ItemPage<TItem>>>,
): PagedLiveSearch<TItem> {
  const [criteria, setCriteria] = useState<PagedLiveSearchCriteria>({
    page: FIRST_PAGE,
    text: undefined,
  });
  const [outcome, setOutcome] = useState<
    PagedLiveSearchOutcome<TItem> | undefined
  >(undefined);
  const [isSearching, setIsSearching] = useState<boolean>(true);

  useEffect(() => {
    const { page, text }: PagedLiveSearchCriteria = criteria;
    let isLatestSearch: boolean = true;

    setIsSearching(true);

    const timeout: ReturnType<typeof setTimeout> = setTimeout(
      () => {
        void runSearch(async () => search(text, page)).then(
          (result: HttpApiResult<ItemPage<TItem>>): void => {
            if (isLatestSearch) {
              setOutcome({ result, text });
              setIsSearching(false);
            }
          },
        );
      },
      text === undefined
        ? NO_DELAY_MILLISECONDS
        : LIVE_SEARCH_DELAY_MILLISECONDS,
    );

    return (): void => {
      isLatestSearch = false;
      clearTimeout(timeout);
    };
  }, [criteria, search]);

  function setPage(page: number): void {
    setCriteria(({ text }: PagedLiveSearchCriteria) => ({ page, text }));
  }

  function setValue(value: string): void {
    const text: string | undefined = readSearchText(value);

    setCriteria((currentCriteria: PagedLiveSearchCriteria) =>
      currentCriteria.text === text
        ? currentCriteria
        : { page: FIRST_PAGE, text },
    );
  }

  return { isSearching, outcome, setPage, setValue };
}
