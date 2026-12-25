import { beforeAll, describe, expect, it } from 'vitest';

import { readFormTexts } from './readFormTexts.ts';

describe(readFormTexts, () => {
  describe('having texts, a file and another field', () => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        const formData: FormData = new FormData();

        formData.append('color', 'red');
        formData.append('color', new File([], 'blue.txt'));
        formData.append('size', 'small');
        formData.append('color', 'green');

        result = readFormTexts(formData, 'color');
      });

      it('should return the texts of the field, in order', () => {
        expect(result).toStrictEqual(['red', 'green']);
      });
    });
  });
});
