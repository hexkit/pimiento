export interface ProductTagFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly value?: string | undefined;
  readonly valueLike?: string | undefined;
  readonly productIds?: readonly string[] | undefined;
  readonly storeIds?: readonly string[] | undefined;
}
