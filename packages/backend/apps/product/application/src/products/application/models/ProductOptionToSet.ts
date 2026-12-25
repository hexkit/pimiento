import { type ExclusiveProductOptionToCreate } from './ExclusiveProductOptionToCreate.js';
import { type SelectProductOptionCommand } from './SelectProductOptionCommand.js';

export type ProductOptionToSet =
  | ExclusiveProductOptionToCreate
  | SelectProductOptionCommand;
