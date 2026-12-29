import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { TaxNameField } from './TaxNameField.tsx';

describe(TaxNameField, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <TaxNameField defaultValue="VAT" hint="A name." label="Tax name" />,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should render a required name of at most 128 characters', () => {
      const input: HTMLInputElement = screen.getByLabelText('Tax name');

      expect([
        input.name,
        input.value,
        input.required,
        input.maxLength,
      ]).toStrictEqual(['name', 'VAT', true, 128]);
    });
  });
});
