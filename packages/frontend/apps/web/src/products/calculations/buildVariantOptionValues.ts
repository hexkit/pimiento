import {
  type ProductOption,
  type ProductOptionValue,
  type ProductVariant,
} from '@pimiento/backend-http';

import { type VariantOptionValue } from '../models/VariantOptionValue.ts';

export function buildVariantOptionValues(
  variant: ProductVariant,
  productOptions: readonly ProductOption[],
): VariantOptionValue[] {
  return productOptions.map((option: ProductOption): VariantOptionValue => ({
    optionId: option.id,
    optionTitle: option.title,
    value: option.values.find(({ id }: ProductOptionValue): boolean =>
      variant.optionValueIds.includes(id),
    )?.value,
  }));
}
