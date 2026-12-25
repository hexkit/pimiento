import { type CreateExclusiveProductOptionCommand } from './CreateExclusiveProductOptionCommand.js';
import { type SelectProductOptionCommand } from './SelectProductOptionCommand.js';

export type SetProductOptionCommand =
  | CreateExclusiveProductOptionCommand
  | SelectProductOptionCommand;
