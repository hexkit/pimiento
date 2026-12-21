import { useEffect, useState } from 'react';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { readLiveSearchText } from '../calculations/readLiveSearchText.ts';
import { LIVE_SEARCH_DELAY_MILLISECONDS } from '../models/liveSearchLimits.ts';
import { type LiveSearchOutcome } from '../models/LiveSearchOutcome.ts';

export interface LiveSearch<TItem> {
  isSearching: boolean;
  outcome: LiveSearchOutcome<TItem> | undefined;
  setValue: (value: string) => void;
}

export function useLiveSearch<TItem>(
  search: (text: string) => Promise<HttpApiResult<readonly TItem[]>>,
): LiveSearch<TItem> {
  const [value, setValue] = useState<string>('');
  const [outcome, setOutcome] = useState<LiveSearchOutcome<TItem> | undefined>(
    undefined,
  );
  const [isSearching, setIsSearching] = useState<boolean>(false);

  useEffect(() => {
    const text: string | undefined = readLiveSearchText(value);

    if (text === undefined) {
      setOutcome(undefined);
      setIsSearching(false);

      return undefined;
    }

    let isLatestSearch: boolean = true;

    setIsSearching(true);

    const timeout: ReturnType<typeof setTimeout> = setTimeout(() => {
      void runSearch(search, text).then(
        (result: HttpApiResult<readonly TItem[]>): void => {
          if (isLatestSearch) {
            setOutcome({ result, text });
            setIsSearching(false);
          }
        },
      );
    }, LIVE_SEARCH_DELAY_MILLISECONDS);

    return (): void => {
      isLatestSearch = false;
      clearTimeout(timeout);
    };
  }, [search, value]);

  return { isSearching, outcome, setValue };
}

async function runSearch<TItem>(
  search: (text: string) => Promise<HttpApiResult<readonly TItem[]>>,
  text: string,
): Promise<HttpApiResult<readonly TItem[]>> {
  try {
    return await search(text);
  } catch (_error: unknown) {
    return { code: 'unreachable', isSuccess: false };
  }
}
