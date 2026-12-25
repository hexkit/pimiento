import { areDistinct } from '../../../fields/domain/calculations/areDistinct.js';
import { type CreateProductOptionValueCommand } from '../../../productOptions/application/models/CreateProductOptionValueCommand.js';
import { areValidProductOptionValues } from '../../../productOptions/domain/calculations/areValidProductOptionValues.js';
import { isValidProductOptionTitle } from '../../../productOptions/domain/calculations/isValidProductOptionTitle.js';
import { type CreateExclusiveProductOptionCommand } from '../models/CreateExclusiveProductOptionCommand.js';
import { type SelectProductOptionCommand } from '../models/SelectProductOptionCommand.js';
import { type SetProductOptionCommand } from '../models/SetProductOptionCommand.js';

const MAXIMUM_SELECTED_VALUES: number = 100;

function isValidExclusiveOption(
  option: CreateExclusiveProductOptionCommand,
): boolean {
  return (
    isValidProductOptionTitle(option.title) &&
    areValidProductOptionValues(
      option.values.map(
        (value: CreateProductOptionValueCommand): string => value.value,
      ),
    )
  );
}

function isValidSelection(option: SelectProductOptionCommand): boolean {
  return (
    option.valueIds.length > 0 &&
    option.valueIds.length <= MAXIMUM_SELECTED_VALUES &&
    areDistinct(
      option.valueIds.map((valueId: string): string => valueId.toLowerCase()),
    )
  );
}

export function isValidSetProductOption(
  option: SetProductOptionCommand,
): boolean {
  return option.kind === 'exclusive'
    ? isValidExclusiveOption(option)
    : isValidSelection(option);
}
