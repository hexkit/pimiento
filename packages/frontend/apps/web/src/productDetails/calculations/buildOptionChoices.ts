import {
  type ProductOptionValue,
  type PublishedProductOption,
  type PublishedProductVariant,
} from '@pimiento/backend-http';

import { type ChosenValueIds } from '../models/ChosenValueIds.ts';
import { type ProductChoice } from '../models/ProductChoice.ts';

export function buildOptionChoices(
  option: PublishedProductOption,
  variants: readonly PublishedProductVariant[],
  chosenValueIds: ChosenValueIds,
): ProductChoice[] {
  const otherChosenValueIds: string[] = Object.entries(chosenValueIds).flatMap(
    ([optionId, valueId]: [string, string]): string[] =>
      optionId === option.id ? [] : [valueId],
  );

  return option.values.map(({ id, value }: ProductOptionValue) => ({
    isAvailable: variants.some(
      ({ optionValueIds }: PublishedProductVariant): boolean =>
        [id, ...otherChosenValueIds].every((valueId: string): boolean =>
          optionValueIds.includes(valueId),
        ),
    ),
    label: value,
    value: id,
  }));
}
