import {
  type PublishedProductOption,
  type PublishedProductVariant,
} from '@pimiento/backend-http';

import { type ChosenValueIds } from '../models/ChosenValueIds.ts';

export function findVariantByValues(
  options: readonly PublishedProductOption[],
  variants: readonly PublishedProductVariant[],
  chosenValueIds: ChosenValueIds,
): PublishedProductVariant | undefined {
  return variants.find(({ optionValueIds }: PublishedProductVariant): boolean =>
    options.every(({ id }: PublishedProductOption): boolean => {
      const chosenValueId: string | undefined = chosenValueIds[id];

      return (
        chosenValueId !== undefined && optionValueIds.includes(chosenValueId)
      );
    }),
  );
}
