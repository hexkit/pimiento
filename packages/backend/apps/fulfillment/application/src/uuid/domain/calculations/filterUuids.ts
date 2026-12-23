import { isUuid } from './isUuid.js';

export function filterUuids(
  ids: readonly string[] | undefined,
): string[] | undefined {
  return ids?.filter(isUuid);
}
