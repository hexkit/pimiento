import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type Tax } from '@pimiento/backend-http';
import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';

import { readTaxSettings } from '../calculations/readTaxSettings.ts';
import { TaxFixtures } from '../fixtures/TaxFixtures.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { type TaxSettings } from '../models/TaxSettings.ts';
import { TaxSettingsFields } from './TaxSettingsFields.tsx';

const DEFAULT_SETTINGS_FIXTURE: TaxSettings = {
  effect: 'charge',
  isNeverIncluded: false,
  name: TaxFixtures.any.name,
  place: 'destination',
  rounding: { level: 'line', mode: 'half-up' },
  taxZoneId: TaxZoneFixtures.any.id,
};
const CHANGED_SETTINGS_FIXTURE: TaxSettings = {
  ...DEFAULT_SETTINGS_FIXTURE,
  effect: 'withhold',
  isNeverIncluded: true,
  place: 'seller',
  rounding: { level: 'order', mode: 'down' },
};
const CHANGED_TAX_FIXTURE: Tax = {
  ...TaxFixtures.any,
  ...CHANGED_SETTINGS_FIXTURE,
};

function readFields(container: HTMLElement): FormData {
  const form: HTMLFormElement | null = container.querySelector('form');

  if (form === null) {
    throw new Error('Expected a form');
  }

  return new FormData(form);
}

describe(TaxSettingsFields, () => {
  describe.each<[string, Tax | undefined, TaxSettings]>([
    ['no tax', undefined, { ...DEFAULT_SETTINGS_FIXTURE, name: '' }],
    ['a tax', CHANGED_TAX_FIXTURE, CHANGED_SETTINGS_FIXTURE],
  ])(
    'having %s',
    (_: string, taxFixture: Tax | undefined, expected: TaxSettings) => {
      describe('when submitted', () => {
        let result: unknown;

        beforeAll(() => {
          const { container }: RenderResult = render(
            <form>
              <TaxSettingsFields
                {...(taxFixture === undefined ? {} : { tax: taxFixture })}
                taxZones={[TaxZoneFixtures.any]}
              />
            </form>,
          );

          result = readTaxSettings(readFields(container));
        });

        afterAll(() => {
          cleanup();
        });

        it('should submit the settings', () => {
          expect(result).toStrictEqual(expected);
        });

        it('should explain each choice in plain words', () => {
          expect(screen.getByLabelText('Which address decides?')).toBeDefined();
          expect(
            screen.getByRole('option', {
              name: 'The buyer keeps it and pays it to the tax office',
            }),
          ).toBeDefined();
        });
      });
    },
  );
});
