export interface TaxFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly nameLike?: string | undefined;
  readonly storeIds?: readonly string[] | undefined;
  readonly taxZoneIds?: readonly string[] | undefined;
}
