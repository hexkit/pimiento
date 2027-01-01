import { isValidText } from './isValidText.js';

const MAXIMUM_NAME_LENGTH: number = 128;

export function isValidStockLocationName(name: string): boolean {
  return isValidText(name, MAXIMUM_NAME_LENGTH);
}
