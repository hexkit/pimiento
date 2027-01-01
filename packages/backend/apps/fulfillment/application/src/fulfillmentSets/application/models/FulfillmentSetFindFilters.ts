export interface FulfillmentSetFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly nameLike?: string | undefined;
  readonly stockLocationIds?: readonly string[] | undefined;
  readonly storeIds?: readonly string[] | undefined;
}
