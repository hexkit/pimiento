import { type Pagination } from '@pimiento/backend-common';

import { type ServiceZoneFindFilters } from './ServiceZoneFindFilters.js';

export interface ServiceZonesToFind {
  readonly filters: Omit<ServiceZoneFindFilters, 'fulfillmentSetIds'>;
  readonly fulfillmentSetId: string;
  readonly pagination: Pagination;
  readonly storeId: string;
}
