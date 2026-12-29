import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRequirementCreation } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxRequirementCreation } from './readTaxRequirementCreation.ts';

describe(readTaxRequirementCreation, () => {
  describe.each<[string, FormData, TaxRequirementCreation | undefined]>([
    [
      'a scope',
      FormDataFixtures.withFields([
        ['scope', 'line'],
        ['name', ' VAT '],
        ['steps.keys', '0'],
        ['steps.0.actor', 'buyer'],
        ['steps.0.name', 'Send it'],
      ]),
      {
        name: 'VAT',
        scope: 'line',
        steps: [{ actor: 'buyer', instructions: null, name: 'Send it' }],
      },
    ],
    [
      'no scope',
      FormDataFixtures.withFields([
        ['name', ' VAT '],
        ['steps.keys', '0'],
        ['steps.0.actor', 'buyer'],
        ['steps.0.name', 'Send it'],
      ]),
      undefined,
    ],
    [
      'an invalid step',
      FormDataFixtures.withFields([
        ['scope', 'line'],
        ['steps.keys', '0'],
      ]),
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: TaxRequirementCreation | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRequirementCreation(inputFixture);
        });

        it('should return the tax requirement', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
