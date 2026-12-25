import { beforeAll, describe, expect, it } from 'vitest';

import { buildHandle } from './buildHandle.js';

describe(buildHandle, () => {
  describe.each<[string, string, string]>([
    ['words', 'Linen Shirt', 'linen-shirt'],
    [
      'diacritics and punctuation',
      ' ¡Camisón, de Señora! ',
      'camison-de-senora',
    ],
    ['no letters nor digits', '日本', ''],
    [
      'a text whose 255th handle character is a hyphen',
      `${'a'.repeat(254)} b`,
      'a'.repeat(254),
    ],
  ])('having %s', (_: string, textFixture: string, expected: string) => {
    describe('when called', () => {
      let result: unknown;

      beforeAll(() => {
        result = buildHandle(textFixture);
      });

      it('should return the expected value', () => {
        expect(result).toStrictEqual(expected);
      });
    });
  });
});
