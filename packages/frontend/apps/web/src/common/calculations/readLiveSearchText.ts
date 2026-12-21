import { LIVE_SEARCH_MINIMUM_LENGTH } from '../models/liveSearchLimits.ts';

export function readLiveSearchText(value: string): string | undefined {
  const text: string = value.trim();

  return Array.from(text).length >= LIVE_SEARCH_MINIMUM_LENGTH
    ? text
    : undefined;
}
