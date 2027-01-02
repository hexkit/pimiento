import {
  type PublishedProductOption,
  type PublishedProductVariant,
} from '@pimiento/backend-http';

import { readChosenValueIds } from './readChosenValueIds.ts';

export function canOptionsTellVariantsApart(
  options: readonly PublishedProductOption[],
  variants: readonly PublishedProductVariant[],
): boolean {
  const valueIdsOfVariants: string[][] = variants.map(
    (variant: PublishedProductVariant): string[] =>
      Object.values(readChosenValueIds(options, variant)),
  );
  const combinations: Set<string> = new Set(
    valueIdsOfVariants.map((valueIds: string[]): string => valueIds.join()),
  );

  return (
    options.length > 0 &&
    combinations.size === variants.length &&
    valueIdsOfVariants.every(
      (valueIds: string[]): boolean => valueIds.length === options.length,
    )
  );
}
