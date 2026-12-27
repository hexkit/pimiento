import { isStorableText } from './isStorableText.js';

export function isFilledText(value: string): boolean {
  return value.trim().length > 0 && isStorableText(value);
}
