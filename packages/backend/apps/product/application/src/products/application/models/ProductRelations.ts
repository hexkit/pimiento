import { type SetProductOptionCommand } from './SetProductOptionCommand.js';

export interface ProductRelations {
  categoryIds: readonly string[];
  options: readonly SetProductOptionCommand[];
  ownedOptionIds: readonly string[];
  storeId: string;
  tagIds: readonly string[];
  typeIds: readonly string[];
}
