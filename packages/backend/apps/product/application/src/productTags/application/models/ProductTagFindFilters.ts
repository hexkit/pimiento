export interface ProductTagFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly valueLike?: string | undefined;
  readonly storeIds?: readonly string[] | undefined;
}
