import { type ProductOption } from '@pimiento/backend-http';

export interface ExistingProductOptionSelectionDraft {
  key: number;
  option: ProductOption;
  valueIds: readonly string[];
}

interface ExclusiveProductOptionDraft {
  key: number;
  option: undefined;
}

export type ProductOptionSelectionDraft =
  | ExclusiveProductOptionDraft
  | ExistingProductOptionSelectionDraft;
