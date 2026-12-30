import { LIVE_SEARCH_MINIMUM_LENGTH } from '../models/liveSearchLimits.ts';

/** A shorter text only matches a whole name. */
export function isPartialSearchText(text: string): boolean {
  return Array.from(text).length >= LIVE_SEARCH_MINIMUM_LENGTH;
}
