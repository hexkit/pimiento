import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';

import { taxScopeChoices } from '../data/taxScopeChoices.ts';
import { ExplainedSelectField } from './ExplainedSelectField.tsx';

describe(ExplainedSelectField, () => {
  describe('when another choice is selected', () => {
    let onChangeMock: Mock<(value: string) => void>;
    let select: HTMLSelectElement;

    beforeAll(async () => {
      onChangeMock = vitest.fn();
      render(
        <ExplainedSelectField
          choices={taxScopeChoices}
          defaultValue="line"
          label="Scope"
          name="scope"
          onChange={onChangeMock}
        />,
      );
      select = screen.getByLabelText('Scope');

      await userEvent.selectOptions(select, 'order');
    });

    afterAll(() => {
      cleanup();
    });

    it('should call onChange() with the choice', () => {
      expect(onChangeMock).toHaveBeenCalledExactlyOnceWith('order');
    });

    it('should describe the select with the hint of the choice', () => {
      expect(select.getAttribute('aria-describedby')).toBe(
        screen.getByText(/^One fixed fee for each order/).id,
      );
    });
  });

  describe('when called', () => {
    beforeAll(() => {
      render(
        <ExplainedSelectField
          choices={taxScopeChoices}
          defaultValue="line"
          label="Scope"
          name="scope"
        />,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should select the default choice and show its hint', () => {
      expect(screen.getByLabelText<HTMLSelectElement>('Scope').value).toBe(
        'line',
      );
      expect(
        screen.getByText(
          'Calculated for each item and shipping charge, such as VAT.',
        ),
      ).toBeDefined();
    });
  });
});
