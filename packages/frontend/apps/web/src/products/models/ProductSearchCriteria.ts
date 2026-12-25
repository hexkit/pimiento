import { type ProductStatus } from '@pimiento/backend-http';

export interface ProductSearchCriteria {
  ids?: readonly string[];
  page: number;
  pageSize: number;
  statuses?: readonly ProductStatus[];
  titleLike?: string;
}
