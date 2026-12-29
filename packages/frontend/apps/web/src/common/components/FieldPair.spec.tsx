import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { FieldPair } from './FieldPair.tsx';

describe(FieldPair, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <FieldPair>
          <input aria-label="From" />
          <input aria-label="To" />
        </FieldPair>,
      );
    });

    afterAll(() => {
      cleanup();
    });

    it('should render both fields', () => {
      expect(screen.getAllByRole('textbox')).toHaveLength(2);
    });
  });
});
