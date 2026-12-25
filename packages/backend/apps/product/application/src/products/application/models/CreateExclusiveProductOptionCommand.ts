import { type CreateProductOptionValueCommand } from '../../../productOptions/application/models/CreateProductOptionValueCommand.js';

export interface CreateExclusiveProductOptionCommand {
  id: string;
  kind: 'exclusive';
  title: string;
  values: readonly CreateProductOptionValueCommand[];
}
