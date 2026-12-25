import { type ProductOptionSelection } from '../../../products/domain/models/ProductOptionSelection.js';
import { type ProductVariantOptionValue } from '../models/ProductVariantOptionValue.js';

export function findProductVariantOptionValues(
  options: readonly ProductOptionSelection[],
  optionValueIds: readonly string[],
): ProductVariantOptionValue[] | undefined {
  const optionValues: ProductVariantOptionValue[] = options.flatMap(
    (option: ProductOptionSelection): ProductVariantOptionValue[] =>
      optionValueIds
        .map((optionValueId: string): string => optionValueId.toLowerCase())
        .filter((optionValueId: string): boolean =>
          option.valueIds.includes(optionValueId),
        )
        .map((valueId: string): ProductVariantOptionValue => ({
          optionId: option.optionId,
          valueId,
        })),
  );
  const optionIds: Set<string> = new Set(
    optionValues.map(
      (optionValue: ProductVariantOptionValue): string => optionValue.optionId,
    ),
  );

  return optionIds.size === options.length &&
    optionValues.length === options.length &&
    optionValueIds.length === options.length
    ? optionValues
    : undefined;
}
