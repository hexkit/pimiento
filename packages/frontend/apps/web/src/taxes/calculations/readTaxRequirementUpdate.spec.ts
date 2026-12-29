import { beforeAll, describe, expect, it } from 'vitest';

import { type TaxRequirementUpdate } from '@pimiento/backend-http';

import { FormDataFixtures } from '../fixtures/FormDataFixtures.ts';
import { readTaxRequirementUpdate } from './readTaxRequirementUpdate.ts';

describe(readTaxRequirementUpdate, () => {
  describe.each<[string, FormData, TaxRequirementUpdate | undefined]>([
    [
      'steps',
      FormDataFixtures.withFields([
        ['name', ' VAT '],
        ['steps.keys', '0'],
        ['steps.0.actor', 'buyer'],
        ['steps.0.name', 'Send it'],
      ]),
      {
        name: 'VAT',
        steps: [{ actor: 'buyer', instructions: null, name: 'Send it' }],
      },
    ],
    [
      'no steps',
      FormDataFixtures.withFields([['name', 'VAT']]),
      { name: 'VAT', steps: [] },
    ],
    [
      'an invalid step',
      FormDataFixtures.withFields([
        ['name', 'VAT'],
        ['steps.keys', '0'],
      ]),
      undefined,
    ],
  ])(
    'having %s',
    (
      _: string,
      inputFixture: FormData,
      expected: TaxRequirementUpdate | undefined,
    ) => {
      describe('when called', () => {
        let result: unknown;

        beforeAll(() => {
          result = readTaxRequirementUpdate(inputFixture);
        });

        it('should return the update', () => {
          expect(result).toStrictEqual(expected);
        });
      });
    },
  );
});
