import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { TaxFlagSelectField } from './TaxFlagSelectField.tsx';

describe(TaxFlagSelectField, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <TaxFlagSelectField
          defaultValue
          falseLabel="No"
          label="Answer"
          name="flag"
          trueLabel="Yes"
        />,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should select the default answer', () => {
      expect(screen.getByLabelText<HTMLSelectElement>('Answer').value).toBe(
        'true',
      );
    });
  });
});
