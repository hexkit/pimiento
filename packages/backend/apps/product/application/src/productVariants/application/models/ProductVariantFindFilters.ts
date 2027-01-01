import { type ProductStatus } from '../../../products/domain/models/ProductStatus.js';

export interface ProductVariantFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly productIds?: readonly string[] | undefined;
  readonly productStatuses?: readonly ProductStatus[] | undefined;
  readonly storeIds?: readonly string[] | undefined;
}
