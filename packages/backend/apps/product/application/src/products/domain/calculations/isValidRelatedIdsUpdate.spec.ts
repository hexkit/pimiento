import { beforeAll, describe, expect, it } from 'vitest';

import { type RelatedIdsUpdate } from '../models/RelatedIdsUpdate.js';
import { isValidRelatedIdsUpdate } from './isValidRelatedIdsUpdate.js';

const ANY_ID: string = 'a0000000-0000-4000-8000-000000000001';
const OTHER_ID: string = 'a0000000-0000-4000-8000-000000000002';

function buildIds(length: number): string[] {
  return Array.from(
    { length },
    (_value: unknown, index: number): string =>
      `a0000000-0000-4000-8000-${String(index).padStart(12, '0')}`,
  );
}

describe(isValidRelatedIdsUpdate, () => {
  describe.each<[string, RelatedIdsUpdate, boolean]>([
    ['no changes', { ids: undefined, idsToAdd: [], idsToRemove: [] }, true],
    [
      'only a replacement',
      { ids: [ANY_ID], idsToAdd: [], idsToRemove: [] },
      true,
    ],
    [
      'an id to add and another to remove',
      { ids: undefined, idsToAdd: [ANY_ID], idsToRemove: [OTHER_ID] },
      true,
    ],
    [
      'a replacement and an id to add',
      { ids: [], idsToAdd: [ANY_ID], idsToRemove: [] },
      false,
    ],
    [
      'a replacement and an id to remove',
      { ids: [], idsToAdd: [], idsToRemove: [ANY_ID] },
      false,
    ],
    [
      'the same id to add and to remove, in another case',
      {
        ids: undefined,
        idsToAdd: [ANY_ID],
        idsToRemove: [ANY_ID.toUpperCase()],
      },
      false,
    ],
    [
      '51 ids to add',
      { ids: undefined, idsToAdd: buildIds(51), idsToRemove: [] },
      false,
    ],
    [
      '51 ids to remove',
      { ids: undefined, idsToAdd: [], idsToRemove: buildIds(51) },
      false,
    ],
    [
      'an id to remove that is not a UUID',
      { ids: undefined, idsToAdd: [], idsToRemove: ['not-a-uuid'] },
      false,
    ],
  ])(
    'having %s',
    (_: string, updateFixture: RelatedIdsUpdate, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidRelatedIdsUpdate(updateFixture);
        });

        it(`should return ${String(expected)}`, () => {
          expect(result).toBe(expected);
        });
      });
    },
  );
});
