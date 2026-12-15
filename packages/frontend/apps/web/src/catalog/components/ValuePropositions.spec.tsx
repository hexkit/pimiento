import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { ValuePropositions } from './ValuePropositions.tsx';

describe(ValuePropositions, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<ValuePropositions />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should render three value propositions', () => {
      expect(screen.getAllByRole('heading', { level: 3 })).toHaveLength(3);
    });
  });
});
