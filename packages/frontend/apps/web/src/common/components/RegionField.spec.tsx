import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { smallestRegionOptionsByCountry } from '../data/smallestRegionOptionsByCountry.ts';
import { RegionField } from './RegionField.tsx';

function readProvinceCode(): string | undefined {
  return document.querySelector<HTMLInputElement>('input[name="region"]')
    ?.value;
}

function renderField(
  countryCode: string,
  provinceCode: string | undefined,
): void {
  render(
    <RegionField
      countryCode={countryCode}
      name="region"
      provinceCode={provinceCode}
      regionOptionsByCountry={smallestRegionOptionsByCountry}
    />,
  );
}

describe(RegionField, () => {
  describe.each<[string, string | undefined, string | undefined]>([
    ['no region', undefined, undefined],
    ['a region of the list', 'BI', 'BI'],
    ['a region that is not in the list', 'PV', undefined],
  ])(
    'having %s',
    (
      _: string,
      provinceCodeFixture: string | undefined,
      expectedProvinceCode: string | undefined,
    ) => {
      describe('when called', () => {
        beforeAll(() => {
          renderField('ES', provinceCodeFixture);
        });

        afterAll(() => {
          cleanup();
        });

        it('should submit the region only if it can be chosen', () => {
          expect(readProvinceCode()).toBe(expectedProvinceCode);
        });
      });
    },
  );

  describe('when a region is chosen', () => {
    beforeAll(async () => {
      renderField('ES', undefined);

      await userEvent.type(
        screen.getByRole('combobox', { name: 'Region' }),
        'Bizkaia{Enter}',
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should submit it', () => {
      expect(readProvinceCode()).toBe('BI');
    });
  });

  describe('having a country without regions', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderField('PR', undefined);
      });

      afterAll(() => {
        cleanup();
      });

      it('should render nothing', () => {
        expect(screen.queryByRole('combobox')).toBeNull();
      });
    });
  });
});
