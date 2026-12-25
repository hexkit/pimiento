import { beforeAll, describe, expect, it } from 'vitest';

import { type SetProductOptionCommand } from '../models/SetProductOptionCommand.js';
import { isValidSetProductOption } from './isValidSetProductOption.js';

describe(isValidSetProductOption, () => {
  describe.each<[string, SetProductOptionCommand, boolean]>([
    ['a selection', { kind: 'existing', optionId: 'a', valueIds: ['b'] }, true],
    [
      'a selection without values',
      { kind: 'existing', optionId: 'a', valueIds: [] },
      false,
    ],
    [
      'a selection with a repeated value',
      { kind: 'existing', optionId: 'a', valueIds: ['b', 'B'] },
      false,
    ],
    [
      'a selection of 101 values',
      {
        kind: 'existing',
        optionId: 'a',
        valueIds: Array.from(
          { length: 101 },
          (_value: unknown, index: number): string => String(index),
        ),
      },
      false,
    ],
    [
      'an exclusive option',
      {
        id: 'a',
        kind: 'exclusive',
        title: 'Size',
        values: [{ id: 'b', value: 'S' }],
      },
      true,
    ],
    [
      'an exclusive option without title',
      {
        id: 'a',
        kind: 'exclusive',
        title: '',
        values: [{ id: 'b', value: 'S' }],
      },
      false,
    ],
    [
      'an exclusive option without values',
      { id: 'a', kind: 'exclusive', title: 'Size', values: [] },
      false,
    ],
  ])(
    'having %s',
    (_: string, optionFixture: SetProductOptionCommand, expected: boolean) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = isValidSetProductOption(optionFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
