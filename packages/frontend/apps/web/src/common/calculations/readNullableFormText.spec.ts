import { beforeAll, describe, expect, it } from 'vitest';

import { readNullableFormText } from './readNullableFormText.ts';

describe(readNullableFormText, () => {
  describe.each<[string, string, string | null]>([
    ['a text with spaces around', ' Cotton ', 'Cotton'],
    ['a blank text', '  ', null],
    ['no text', '', null],
  ])('having %s', (_: string, textFixture: string, expected: string | null) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        const formData: FormData = new FormData();

        formData.append('material', textFixture);

        result = readNullableFormText(formData, 'material');
      });

      it('should return the text, or null', () => {
        expect(result).toBe(expected);
      });
    });
  });
});
