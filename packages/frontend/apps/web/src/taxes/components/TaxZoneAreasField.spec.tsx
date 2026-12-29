import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { type TaxZoneArea } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { readTaxListItems } from '../calculations/readTaxListItems.ts';
import { readTaxZoneArea } from '../calculations/readTaxZoneArea.ts';
import { TaxZoneFixtures } from '../fixtures/TaxZoneFixtures.ts';
import { TaxZoneAreasField } from './TaxZoneAreasField.tsx';

function readFields(container: HTMLElement): FormData {
  const form: HTMLFormElement | null = container.querySelector('form');

  if (form === null) {
    throw new Error('Expected a form');
  }

  return new FormData(form);
}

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

function readAreas(container: HTMLElement): unknown {
  return readTaxListItems(readFields(container), 'areas', readTaxZoneArea);
}

function renderField(areas: readonly TaxZoneArea[]): HTMLElement {
  return render(
    <form>
      <TaxZoneAreasField areas={areas} />
    </form>,
  ).container;
}

describe(TaxZoneAreasField, () => {
  describe('having no areas', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderField([]);
      });

      afterAll(() => {
        cleanup();
      });

      it('should ask for an included area', () => {
        expect(
          screen.getByText('No areas yet. Include at least one.'),
        ).toBeDefined();
      });
    });
  });

  describe('having an included and an excluded area', () => {
    describe('when called', () => {
      let areas: unknown;

      beforeAll(() => {
        areas = readAreas(renderField(TaxZoneFixtures.any.areas));
      });

      afterAll(() => {
        cleanup();
      });

      it('should show both by name', () => {
        expect(
          screen.getByRole('list', { name: 'Included areas' }).textContent,
        ).toBe('Spain');
        expect(
          screen.getByRole('list', { name: 'Excluded areas' }).textContent,
        ).toBe('Las Palmas, Spain');
      });

      it('should submit them unchanged', () => {
        expect(areas).toStrictEqual(TaxZoneFixtures.any.areas);
      });
    });

    describe('when a country is added and another area is removed', () => {
      let container: HTMLElement;

      beforeAll(async () => {
        container = renderField(TaxZoneFixtures.any.areas);

        await pickOptions('Countries', ['France']);
        await userEvent.click(screen.getByRole('button', { name: 'Add area' }));
        await userEvent.click(
          screen.getByRole('button', { name: 'Remove Spain' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should submit the areas that are left', () => {
        expect(readAreas(container)).toStrictEqual([
          { ...TaxZoneFixtures.anyArea, countryCode: 'FR' },
          TaxZoneFixtures.anyExcludedArea,
        ]);
      });
    });

    describe('when an area is changed', () => {
      let container: HTMLElement;

      beforeAll(async () => {
        container = renderField(TaxZoneFixtures.any.areas);

        await userEvent.click(
          screen.getByRole('button', { name: 'Change Spain' }),
        );
        await userEvent.type(
          screen.getByLabelText('City (optional)'),
          'Madrid',
        );
        await userEvent.click(
          screen.getByRole('button', { name: 'Change area' }),
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should replace it in its place', () => {
        expect(readAreas(container)).toStrictEqual([
          { ...TaxZoneFixtures.anyArea, city: 'Madrid' },
          TaxZoneFixtures.anyExcludedArea,
        ]);
      });

      it('should offer to add another area', () => {
        expect(screen.getByRole('button', { name: 'Add area' })).toBeDefined();
      });
    });

    describe('when a change is cancelled', () => {
      let container: HTMLElement;

      beforeAll(async () => {
        container = renderField(TaxZoneFixtures.any.areas);

        await userEvent.click(
          screen.getByRole('button', { name: 'Change Spain' }),
        );
        await userEvent.click(screen.getByRole('button', { name: 'Cancel' }));
      });

      afterAll(() => {
        cleanup();
      });

      it('should keep the areas', () => {
        expect(readAreas(container)).toStrictEqual(TaxZoneFixtures.any.areas);
      });
    });
  });
});
