import { areDistinct } from '../../../fields/domain/calculations/areDistinct.js';

const MAXIMUM_RELATED_IDS: number = 50;

export function areValidRelatedIds(ids: readonly string[]): boolean {
  return (
    ids.length <= MAXIMUM_RELATED_IDS &&
    areDistinct(ids.map((id: string): string => id.toLowerCase()))
  );
}
