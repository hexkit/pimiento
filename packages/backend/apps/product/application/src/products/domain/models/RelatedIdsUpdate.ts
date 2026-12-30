export interface RelatedIdsUpdate {
  /** Replaces every related identifier when set. */
  ids: readonly string[] | undefined;
  idsToAdd: readonly string[];
  idsToRemove: readonly string[];
}
