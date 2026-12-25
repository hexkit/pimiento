import { type ProductStatus } from '@pimiento/backend-http';

export interface ProductSearchParameters {
  ids?: string | string[];
  page?: number;
  pageSize?: number;
  statuses?: ProductStatus | ProductStatus[];
  titleLike?: string;
}
