import { beforeAll, describe, expect, it } from 'vitest';

import { taxScopeChoices } from '../data/taxScopeChoices.ts';
import { type ExplainedChoice } from '../models/ExplainedChoice.ts';
import { findChoiceLabel } from './findChoiceLabel.ts';

describe(findChoiceLabel, () => {
  describe.each<[string, readonly ExplainedChoice<string>[], string]>([
    ['a listed value', taxScopeChoices, 'Each item'],
    ['an unlisted value', [], 'line'],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: readonly ExplainedChoice<string>[],
      expected: string,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = findChoiceLabel(inputFixture, 'line');
        });

        it('should return the label', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
