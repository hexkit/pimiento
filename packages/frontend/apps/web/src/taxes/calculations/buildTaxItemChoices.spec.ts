import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxItem } from '../models/TaxItem.ts';
import { buildTaxItemChoices } from './buildTaxItemChoices.ts';

const ITEMS_FIXTURE: readonly TaxItem[] = [
  { id: 'a', name: 'Bags' },
  { id: 'b', name: 'Books' },
  { id: 'c', name: 'Cars' },
];

describe(buildTaxItemChoices, () => {
  describe.each<[string, string[], string[]]>([
    ['no chosen items', [], ['a', 'b', 'c']],
    ['chosen items', ['c', 'b'], ['c', 'b', 'a']],
    ['a chosen item that is not listed', ['z'], ['a', 'b', 'c']],
  ])(
    'having %s',
    (_: string, chosenIdsFixture: string[], expectedIds: string[]) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = buildTaxItemChoices(ITEMS_FIXTURE, chosenIdsFixture);
        });

        it('should return the chosen items first, in the order chosen', () => {
          expect(result).toStrictEqual(
            expectedIds.map((id: string) => ({
              label: ITEMS_FIXTURE.find(
                (item: TaxItem): boolean => item.id === id,
              )?.name,
              value: id,
            })),
          );
        });
      });
    },
  );
});
