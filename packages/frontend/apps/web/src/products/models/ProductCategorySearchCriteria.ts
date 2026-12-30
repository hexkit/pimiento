export interface ProductCategorySearchCriteria {
  ids?: readonly string[];
  name?: string;
  nameLike?: string;
  page: number;
  pageSize: number;
  parentCategoryIds?: readonly string[];
  productIds?: readonly string[];
}
