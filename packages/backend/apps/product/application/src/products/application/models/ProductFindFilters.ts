import { type ProductStatus } from '../../domain/models/ProductStatus.js';

export interface ProductFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly statuses?: readonly ProductStatus[] | undefined;
  readonly storeIds?: readonly string[] | undefined;
  readonly titleLike?: string | undefined;
}
