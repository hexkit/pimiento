import { type Pagination } from '@pimiento/backend-common';

export interface GeoZonesToFind {
  readonly fulfillmentSetId: string;
  readonly pagination: Pagination;
  readonly serviceZoneId: string;
  readonly storeId: string;
}
