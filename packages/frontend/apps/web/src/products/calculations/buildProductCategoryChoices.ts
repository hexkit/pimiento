import { type ProductCategory } from '@pimiento/backend-http';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { type ProductCategoryBranch } from '../models/ProductCategoryBranch.ts';

const PATH_SEPARATOR: string = ' / ';

export function buildProductCategoryChoices(
  branches: readonly ProductCategoryBranch[],
): SelectChoice[] {
  return branches.map(
    ({ ancestors, category }: ProductCategoryBranch): SelectChoice => ({
      label: [...ancestors, category]
        .map(({ name }: ProductCategory): string => name)
        .join(PATH_SEPARATOR),
      value: category.id,
    }),
  );
}
