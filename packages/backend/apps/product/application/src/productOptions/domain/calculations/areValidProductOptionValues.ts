import { areDistinct } from '../../../fields/domain/calculations/areDistinct.js';
import { isValidText } from '../../../fields/domain/calculations/isValidText.js';

const MAXIMUM_VALUE_LENGTH: number = 128;
const MAXIMUM_VALUES: number = 100;

export function areValidProductOptionValues(
  values: readonly string[],
): boolean {
  return (
    values.length > 0 &&
    values.length <= MAXIMUM_VALUES &&
    areDistinct(values) &&
    values.every((value: string): boolean =>
      isValidText(value, MAXIMUM_VALUE_LENGTH),
    )
  );
}
