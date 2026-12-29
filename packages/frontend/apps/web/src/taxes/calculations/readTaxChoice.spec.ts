import { beforeAll, describe, expect, it } from 'vitest';

import { taxScopeChoices } from '../data/taxScopeChoices.ts';
import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxChoice } from './readTaxChoice.ts';

describe(readTaxChoice, () => {
  describe.each<[string, FormData, string | undefined]>([
    [
      'a listed value',
      FormDataFixtures.withFields([['scope', 'order']]),
      'order',
    ],
    [
      'an unlisted value',
      FormDataFixtures.withFields([['scope', 'shop']]),
      undefined,
    ],
    ['no value', FormDataFixtures.withFields([]), undefined],
  ])(
    'having %s',
    (_: string, inputFixture: FormData, expected: string | undefined) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxChoice(inputFixture, 'scope', taxScopeChoices);
        });

        it('should return the choice', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
