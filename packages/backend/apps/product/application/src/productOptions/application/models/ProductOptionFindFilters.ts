export interface ProductOptionFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly isExclusive?: boolean | undefined;
  readonly storeIds?: readonly string[] | undefined;
  readonly titleLike?: string | undefined;
}
