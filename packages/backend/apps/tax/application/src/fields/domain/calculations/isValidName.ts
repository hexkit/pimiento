import { isFilledText } from './isFilledText.js';

const MAXIMUM_NAME_LENGTH: number = 128;

export function isValidName(name: string): boolean {
  return isFilledText(name) && name.length <= MAXIMUM_NAME_LENGTH;
}
