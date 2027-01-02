import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { regionOptionsByCountry } from '../data/regionOptionsByCountry.ts';
import { AddressRegionFields } from './AddressRegionFields.tsx';

function readField(name: string): string | undefined {
  return document.querySelector<HTMLInputElement>(`input[name="${name}"]`)
    ?.value;
}

function renderFields(
  countryCode: string | undefined,
  provinceCode: string | undefined,
): void {
  render(
    <AddressRegionFields
      countryCode={countryCode}
      countryFieldName="countryCode"
      provinceCode={provinceCode}
      provinceFieldName="provinceCode"
      regionOptionsByCountry={regionOptionsByCountry}
    />,
  );
}

describe(AddressRegionFields, () => {
  describe('having no country', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderFields(undefined, undefined);
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask only for the country', () => {
        expect(screen.getByRole('combobox', { name: 'Country' })).toBeDefined();
        expect(screen.queryByRole('combobox', { name: 'Region' })).toBeNull();
        expect(readField('countryCode')).toBeUndefined();
      });
    });

    describe('when a country and one of its regions are chosen', () => {
      beforeAll(async () => {
        renderFields(undefined, undefined);

        await userEvent.type(
          screen.getByRole('combobox', { name: 'Country' }),
          'Spain{Enter}',
        );
        await userEvent.type(
          screen.getByRole('combobox', { name: 'Region' }),
          'Bizkaia{Enter}',
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit both codes', () => {
        expect(readField('countryCode')).toBe('ES');
        expect(readField('provinceCode')).toBe('BI');
      });
    });
  });

  describe('having a country and a region', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderFields('ES', 'BI');
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit both codes', () => {
        expect(readField('countryCode')).toBe('ES');
        expect(readField('provinceCode')).toBe('BI');
      });
    });

    describe('when a country without regions is chosen', () => {
      beforeAll(async () => {
        renderFields('ES', 'BI');

        await userEvent.type(
          screen.getByRole('combobox', { name: 'Country' }),
          'Aruba{Enter}',
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the country without a region', () => {
        expect(readField('countryCode')).toBe('AW');
        expect(readField('provinceCode')).toBeUndefined();
        expect(screen.queryByRole('combobox', { name: 'Region' })).toBeNull();
      });
    });
  });
});
