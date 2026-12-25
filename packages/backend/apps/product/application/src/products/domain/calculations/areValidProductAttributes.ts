import { isUnsetOr } from '../../../fields/domain/calculations/isUnsetOr.js';
import { isValidCountryCode } from '../../../fields/domain/calculations/isValidCountryCode.js';
import { isValidMeasure } from '../../../fields/domain/calculations/isValidMeasure.js';
import { isValidText } from '../../../fields/domain/calculations/isValidText.js';
import { type ProductAttributesChanges } from '../models/ProductAttributesChanges.js';

const MAXIMUM_CUSTOMS_CODE_LENGTH: number = 64;
const MAXIMUM_MATERIAL_LENGTH: number = 255;

function isValidCustomsCode(code: string): boolean {
  return isValidText(code, MAXIMUM_CUSTOMS_CODE_LENGTH);
}

function isValidMaterial(material: string): boolean {
  return isValidText(material, MAXIMUM_MATERIAL_LENGTH);
}

export function areValidProductAttributes(
  attributes: ProductAttributesChanges,
): boolean {
  return (
    isUnsetOr(attributes.height, isValidMeasure) &&
    isUnsetOr(attributes.hsCode, isValidCustomsCode) &&
    isUnsetOr(attributes.length, isValidMeasure) &&
    isUnsetOr(attributes.material, isValidMaterial) &&
    isUnsetOr(attributes.midCode, isValidCustomsCode) &&
    isUnsetOr(attributes.originCountry, isValidCountryCode) &&
    isUnsetOr(attributes.weight, isValidMeasure) &&
    isUnsetOr(attributes.width, isValidMeasure)
  );
}
