import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { TaxScopeText } from './TaxScopeText.tsx';

describe(TaxScopeText, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<TaxScopeText label="Scope" scopeLabel="Each item" />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render the scope as text', () => {
      expect(screen.getByText('Each item')).toBeDefined();
      expect(screen.queryByRole('combobox')).toBeNull();
    });
  });
});
