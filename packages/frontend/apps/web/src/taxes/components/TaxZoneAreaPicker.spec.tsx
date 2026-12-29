import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { type TaxZoneArea } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { TaxZoneAreaPicker } from './TaxZoneAreaPicker.tsx';

type OnPickMock = Mock<(areas: readonly TaxZoneArea[]) => void>;

const onCancelMock: Mock<() => void> = vitest.fn();

async function pickOptions(
  label: string,
  names: readonly string[],
): Promise<void> {
  for (const name of names) {
    await userEvent.type(screen.getByRole('combobox', { name: label }), name);
    await userEvent.click(
      screen.getByRole('option', { name: new RegExp(`^${name}`) }),
    );
  }
}

function renderPicker(
  area: TaxZoneArea | undefined,
  maximumCount: number,
): OnPickMock {
  const onPickMock: OnPickMock = vitest.fn();

  render(
    <TaxZoneAreaPicker
      area={area}
      maximumCount={maximumCount}
      onCancel={onCancelMock}
      onPick={onPickMock}
    />,
  );

  return onPickMock;
}

describe(TaxZoneAreaPicker, () => {
  describe('having no area', () => {
    describe('when nothing is picked', () => {
      beforeAll(() => {
        renderPicker(undefined, 500);
      });

      afterAll(() => {
        cleanup();
      });

      it('should not let an area be added', () => {
        expect(
          screen.getByRole<HTMLButtonElement>('button', { name: 'Add area' })
            .disabled,
        ).toBe(true);
      });
    });

    describe('when several countries are picked', () => {
      let onPickMock: OnPickMock;

      beforeAll(async () => {
        onPickMock = renderPicker(undefined, 500);

        await pickOptions('Countries', ['France', 'Italy', 'Portugal']);
        await userEvent.click(
          screen.getByRole('button', { name: 'Add 3 areas' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should pick an area for each country', () => {
        expect(onPickMock).toHaveBeenCalledExactlyOnceWith(
          ['FR', 'IT', 'PT'].map((countryCode: string): TaxZoneArea => ({
            ...TaxZoneFixtures.anyArea,
            countryCode,
          })),
        );
      });

      it('should not offer provinces, cities or postal codes', () => {
        expect(screen.queryByLabelText('Provinces')).toBeNull();
        expect(screen.queryByLabelText('City (optional)')).toBeNull();
        expect(screen.queryByLabelText('Postal codes')).toBeNull();
      });
    });

    describe('when several provinces of a country are excluded', () => {
      let onPickMock: OnPickMock;

      beforeAll(async () => {
        onPickMock = renderPicker(undefined, 500);

        await userEvent.selectOptions(
          screen.getByLabelText('Include or exclude'),
          'exclude',
        );
        await pickOptions('Countries', ['Spain']);
        await pickOptions('Provinces', [
          'Las Palmas',
          'Santa Cruz de Tenerife',
        ]);
        await userEvent.click(
          screen.getByRole('button', { name: 'Add 2 areas' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should pick an excluded area for each province', () => {
        expect(onPickMock).toHaveBeenCalledExactlyOnceWith([
          TaxZoneFixtures.anyExcludedArea,
          { ...TaxZoneFixtures.anyExcludedArea, provinceCode: 'TF' },
        ]);
      });
    });

    describe('when several postal codes of a city are picked', () => {
      let onPickMock: OnPickMock;

      beforeAll(async () => {
        onPickMock = renderPicker(undefined, 500);

        await pickOptions('Countries', ['Spain']);
        await userEvent.type(
          screen.getByLabelText('City (optional)'),
          'Las Palmas{Enter}',
        );
        await userEvent.selectOptions(
          screen.getByLabelText('Postal codes'),
          'exact',
        );
        await userEvent.type(
          screen.getByLabelText(
            'Postal codes, separated by commas or new lines',
          ),
          '35001, 35002',
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Add 2 areas' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should pick an area for each postal code', () => {
        expect(onPickMock).toHaveBeenCalledExactlyOnceWith(
          ['35001', '35002'].map((value: string): TaxZoneArea => ({
            ...TaxZoneFixtures.anyArea,
            city: 'Las Palmas',
            postalCode: { type: 'exact', value },
          })),
        );
      });
    });

    describe('when a range of postal codes is picked', () => {
      let onPickMock: OnPickMock;

      beforeAll(async () => {
        onPickMock = renderPicker(undefined, 500);

        await pickOptions('Countries', ['Spain']);
        await userEvent.selectOptions(
          screen.getByLabelText('Postal codes'),
          'range',
        );
        await userEvent.type(
          screen.getByLabelText('First postal code'),
          '38000',
        );
        await userEvent.type(
          screen.getByLabelText('Last postal code'),
          '38999',
        );
        await userEvent.click(screen.getByRole('button', { name: 'Add area' }));
      });

      afterAll(() => {
        cleanup();
      });

      it('should pick the area', () => {
        expect(onPickMock).toHaveBeenCalledExactlyOnceWith([
          TaxZoneFixtures.withPostalCodeRange,
        ]);
      });
    });

    describe('when more areas than fit are picked', () => {
      beforeAll(async () => {
        renderPicker(undefined, 1);

        await pickOptions('Countries', ['France', 'Italy']);
      });

      afterAll(() => {
        cleanup();
      });

      it('should say so and not let them be added', () => {
        expect(screen.getByRole('alert').textContent).toBe(
          'A tax zone has at most 500 areas.',
        );
        expect(
          screen.getByRole<HTMLButtonElement>('button', { name: 'Add 2 areas' })
            .disabled,
        ).toBe(true);
      });
    });
  });

  describe('having an area', () => {
    describe('when it is changed', () => {
      let onPickMock: OnPickMock;

      beforeAll(async () => {
        onPickMock = renderPicker(TaxZoneFixtures.withPostalCodePrefix, 500);

        const prefixes: HTMLElement = screen.getByLabelText(
          'First characters, separated by commas or new lines',
        );

        await userEvent.clear(prefixes);
        await userEvent.type(prefixes, '38');
        await userEvent.click(
          screen.getByRole('button', { name: 'Change area' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should pick the changed area', () => {
        expect(onPickMock).toHaveBeenCalledExactlyOnceWith([
          {
            ...TaxZoneFixtures.withPostalCodePrefix,
            postalCode: { type: 'prefix', value: '38' },
          },
        ]);
      });
    });

    describe('when the change is cancelled', () => {
      beforeAll(async () => {
        renderPicker(TaxZoneFixtures.anyArea, 500);

        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      });

      afterAll(() => {
        cleanup();
      });

      it('should call onCancel()', () => {
        expect(onCancelMock).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });
});
