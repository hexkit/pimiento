import {
  type ProductOption,
  type ProductOptionValue,
} from '@pimiento/backend-product-grpc';

import { requireReference } from '../../references/calculations/requireReference.js';

export function findOptionValues(
  option: ProductOption,
  values: readonly string[],
): ProductOptionValue[] {
  const optionValueByValue: ReadonlyMap<string, ProductOptionValue> = new Map(
    option.values.map(
      (optionValue: ProductOptionValue): [string, ProductOptionValue] => [
        optionValue.value,
        optionValue,
      ],
    ),
  );

  return values.map((value: string): ProductOptionValue =>
    requireReference(optionValueByValue, value),
  );
}
