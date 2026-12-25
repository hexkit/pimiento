import { type ProductStatus } from '@pimiento/backend-http';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';

interface ProductStatusChoice extends SelectChoice {
  value: ProductStatus;
}

export const productStatusChoices: readonly ProductStatusChoice[] = [
  { label: 'Draft', value: 'draft' },
  { label: 'Proposed', value: 'proposed' },
  { label: 'Published', value: 'published' },
  { label: 'Rejected', value: 'rejected' },
];
