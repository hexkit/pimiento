import { isValidText } from '../../../fields/domain/calculations/isValidText.js';

const MAXIMUM_TITLE_LENGTH: number = 128;

export function isValidProductOptionTitle(title: string): boolean {
  return isValidText(title, MAXIMUM_TITLE_LENGTH);
}
