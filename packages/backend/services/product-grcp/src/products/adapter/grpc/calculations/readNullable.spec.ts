import { beforeAll, describe, expect, it } from 'vitest';

import { readNullable } from './readNullable.js';

describe(readNullable, () => {
  describe.each<
    [
      string,
      { value?: string | undefined } | undefined,
      string | null | undefined,
    ]
  >([
    ['no message', undefined, undefined],
    ['a message without value', {}, null],
    ['a message with an empty value', { value: '' }, ''],
  ])(
    'having %s',
    (
      _: string,
      messageFixture: { value?: string | undefined } | undefined,
      expected: string | null | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readNullable(messageFixture);
        });

        it('should return the expected value', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
