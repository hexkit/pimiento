import { areDistinct } from '../../../fields/domain/calculations/areDistinct.js';
import { isUuid } from '../../../uuid/domain/calculations/isUuid.js';
import { type RelatedIdsUpdate } from '../models/RelatedIdsUpdate.js';
import { areValidRelatedIds } from './areValidRelatedIds.js';

export function isValidRelatedIdsUpdate({
  ids,
  idsToAdd,
  idsToRemove,
}: RelatedIdsUpdate): boolean {
  const changedIds: string[] = [...idsToAdd, ...idsToRemove].map(
    (id: string): string => id.toLowerCase(),
  );
  const isReplacement: boolean = ids !== undefined;

  return (
    !(isReplacement && changedIds.length > 0) &&
    areDistinct(changedIds) &&
    areValidRelatedIds(idsToAdd) &&
    areValidRelatedIds(idsToRemove) &&
    idsToRemove.every(isUuid)
  );
}
