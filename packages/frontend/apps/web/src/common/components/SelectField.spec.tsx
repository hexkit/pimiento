import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { type SelectChoice } from '../models/SelectChoice.ts';
import { SelectField } from './SelectField.tsx';

const CHOICES_FIXTURE: readonly SelectChoice[] = [
  { label: 'First', value: '1' },
  { label: 'Second', value: '2' },
];

describe(SelectField, () => {
  describe('having a default value and a hint', () => {
    describe('when called', () => {
      let select: HTMLSelectElement;

      beforeAll(() => {
        render(
          <SelectField
            choices={CHOICES_FIXTURE}
            defaultValue="2"
            hint="Pick one."
            label="Position"
            name="position"
          />,
        );

        select = screen.getByLabelText<HTMLSelectElement>('Position');
      });

      afterAll(() => {
        cleanup();
      });

      it('should render the choices with the default one selected', () => {
        expect(select.name).toBe('position');
        expect(select.value).toBe('2');
        expect(
          [...select.options].map(
            (option: HTMLOptionElement): string => option.text,
          ),
        ).toStrictEqual(['First', 'Second']);
      });

      it('should describe the field with the hint', () => {
        expect(select.getAttribute('aria-describedby')).toBe(
          screen.getByText('Pick one.').id,
        );
      });
    });
  });

  describe('having no default value and no hint', () => {
    describe('when called', () => {
      let select: HTMLSelectElement;

      beforeAll(() => {
        render(
          <SelectField
            choices={CHOICES_FIXTURE}
            label="Position"
            name="position"
          />,
        );

        select = screen.getByLabelText<HTMLSelectElement>('Position');
      });

      afterAll(() => {
        cleanup();
      });

      it('should select the first choice', () => {
        expect(select.value).toBe('1');
      });

      it('should not describe the field', () => {
        expect(select.getAttribute('aria-describedby')).toBeNull();
      });
    });
  });

  describe('having an optional value', () => {
    describe('when called', () => {
      beforeAll(() => {
        render(
          <SelectField
            choices={[{ label: 'None', value: '' }, ...CHOICES_FIXTURE]}
            isRequired={false}
            label="Position"
            name="position"
          />,
        );
      });

      afterAll(() => {
        cleanup();
      });

      it('should accept the empty choice', () => {
        const select: HTMLSelectElement =
          screen.getByLabelText<HTMLSelectElement>('Position');

        expect(select.value).toBe('');
        expect(select.checkValidity()).toBe(true);
      });
    });
  });
});
