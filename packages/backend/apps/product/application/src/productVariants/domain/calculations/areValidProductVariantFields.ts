import { isUnsetOr } from '../../../fields/domain/calculations/isUnsetOr.js';
import { isValidHttpUrl } from '../../../fields/domain/calculations/isValidHttpUrl.js';
import { isValidRank } from '../../../fields/domain/calculations/isValidRank.js';
import { isValidText } from '../../../fields/domain/calculations/isValidText.js';
import { areValidProductAttributes } from '../../../products/domain/calculations/areValidProductAttributes.js';
import { areValidRelatedIds } from '../../../products/domain/calculations/areValidRelatedIds.js';
import { type ProductVariantFields } from '../models/ProductVariantFields.js';

const MAXIMUM_CODE_LENGTH: number = 128;
const MAXIMUM_TITLE_LENGTH: number = 255;

function isValidCode(code: string): boolean {
  return isValidText(code, MAXIMUM_CODE_LENGTH);
}

function isValidTitle(title: string): boolean {
  return isValidText(title, MAXIMUM_TITLE_LENGTH);
}

export function areValidProductVariantFields(
  fields: ProductVariantFields,
): boolean {
  return (
    areValidProductAttributes(fields) &&
    isUnsetOr(fields.barcode, isValidCode) &&
    isUnsetOr(fields.ean, isValidCode) &&
    isUnsetOr(fields.imageIds, areValidRelatedIds) &&
    isUnsetOr(fields.rank, isValidRank) &&
    isUnsetOr(fields.sku, isValidCode) &&
    isUnsetOr(fields.thumbnail, isValidHttpUrl) &&
    isUnsetOr(fields.title, isValidTitle) &&
    isUnsetOr(fields.upc, isValidCode)
  );
}
