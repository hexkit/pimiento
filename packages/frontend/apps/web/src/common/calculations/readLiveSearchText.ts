import { isPartialSearchText } from './isPartialSearchText.ts';

export function readLiveSearchText(value: string): string | undefined {
  const text: string = value.trim();

  return isPartialSearchText(text) ? text : undefined;
}
