import { beforeAll, describe, expect, it } from 'vitest';

import { readFormText } from '../../users/calculations/readFormText.ts';
import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxListItems } from './readTaxListItems.ts';

function readNamedItem(
  formData: FormData,
  itemPath: string,
): { name: string } | undefined {
  const name: string = readFormText(formData, `${itemPath}.name`);

  return name === '' ? undefined : { name };
}

describe(readTaxListItems, () => {
  describe.each<[string, FormData, { name: string }[] | undefined]>([
    [
      'items in the order of their keys',
      FormDataFixtures.withFields([
        ['items.keys', '1'],
        ['items.keys', '0'],
        ['items.0.name', 'a'],
        ['items.1.name', 'b'],
      ]),
      [{ name: 'b' }, { name: 'a' }],
    ],
    [
      'an invalid item',
      FormDataFixtures.withFields([
        ['items.keys', '0'],
        ['items.keys', '1'],
        ['items.0.name', 'a'],
      ]),
      undefined,
    ],
    ['no items', FormDataFixtures.withFields([]), []],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: { name: string }[] | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxListItems(inputFixture, 'items', readNamedItem);
        });

        it('should return the items', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
