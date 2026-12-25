import { isUnsetOr } from '../../../fields/domain/calculations/isUnsetOr.js';
import { isValidHandle } from '../../../fields/domain/calculations/isValidHandle.js';
import { isValidRank } from '../../../fields/domain/calculations/isValidRank.js';
import { isValidText } from '../../../fields/domain/calculations/isValidText.js';
import { type ProductCategoryFields } from '../models/ProductCategoryFields.js';

const MAXIMUM_DESCRIPTION_LENGTH: number = 2000;
const MAXIMUM_NAME_LENGTH: number = 128;

function isValidDescription(description: string): boolean {
  return (
    description === '' || isValidText(description, MAXIMUM_DESCRIPTION_LENGTH)
  );
}

function isValidName(name: string): boolean {
  return isValidText(name, MAXIMUM_NAME_LENGTH);
}

export function areValidProductCategoryFields(
  fields: ProductCategoryFields,
): boolean {
  return (
    isUnsetOr(fields.description, isValidDescription) &&
    isUnsetOr(fields.handle, isValidHandle) &&
    isUnsetOr(fields.name, isValidName) &&
    isUnsetOr(fields.rank, isValidRank)
  );
}
