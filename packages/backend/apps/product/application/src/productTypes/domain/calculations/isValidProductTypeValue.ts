import { isValidText } from '../../../fields/domain/calculations/isValidText.js';

const MAXIMUM_VALUE_LENGTH: number = 128;

export function isValidProductTypeValue(value: string): boolean {
  return isValidText(value, MAXIMUM_VALUE_LENGTH);
}
