export interface ProductCategorySearchParameters {
  ids?: string | string[];
  name?: string;
  nameLike?: string;
  page?: number;
  pageSize?: number;
  parentCategoryIds?: string | string[];
  productIds?: string | string[];
}
