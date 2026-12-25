import { type CreateProductOptionValueCommand } from './CreateProductOptionValueCommand.js';

export interface CreateProductOptionCommand {
  id: string;
  storeId: string;
  title: string;
  values: readonly CreateProductOptionValueCommand[];
}
