import { type ProductVariantOptionValue } from '../models/ProductVariantOptionValue.js';

export function buildOptionsKey(
  optionValues: readonly ProductVariantOptionValue[],
): string {
  return optionValues
    .map(
      (optionValue: ProductVariantOptionValue): string => optionValue.valueId,
    )
    .sort()
    .join(',');
}
