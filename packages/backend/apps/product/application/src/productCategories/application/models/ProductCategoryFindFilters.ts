export interface ProductCategoryFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly name?: string | undefined;
  readonly nameLike?: string | undefined;
  readonly parentCategoryIds?: readonly string[] | undefined;
  readonly productIds?: readonly string[] | undefined;
  readonly storeIds?: readonly string[] | undefined;
}
