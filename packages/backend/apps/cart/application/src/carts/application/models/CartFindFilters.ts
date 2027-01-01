export interface CartFindFilters {
  readonly ids?: readonly string[] | undefined;
  readonly isCompleted?: boolean | undefined;
  readonly storeIds?: readonly string[] | undefined;
  readonly userIds?: readonly string[] | undefined;
}
