import {
  type ProductOptionValue,
  type PublishedProductOption,
  type PublishedProductVariant,
} from '@pimiento/backend-http';

import { type ChosenValueIds } from '../models/ChosenValueIds.ts';

export function readChosenValueIds(
  options: readonly PublishedProductOption[],
  variant: PublishedProductVariant | undefined,
): ChosenValueIds {
  return Object.fromEntries(
    options.flatMap(({ id, values }: PublishedProductOption) => {
      const chosenValue: ProductOptionValue | undefined = values.find(
        (value: ProductOptionValue): boolean =>
          variant?.optionValueIds.includes(value.id) === true,
      );

      return chosenValue === undefined ? [] : [[id, chosenValue.id] as const];
    }),
  );
}
