import { afterAll, beforeAll, describe, expect, it } from 'vitest';

import { cleanup, render, screen } from '@testing-library/react';

import { CartFixtures } from '../../carts/fixtures/CartFixtures.ts';
import { AddressText } from './AddressText.tsx';

describe(AddressText, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<AddressText address={CartFixtures.anyAddress} />);
    });

    afterAll(() => {
      cleanup();
    });

    it('should show each part on a line', () => {
      expect(screen.getByText(/Ada Lovelace/).textContent).toBe(
        'Ada Lovelace\nRua Augusta 1\n1100-048 Lisbon\nPortugal',
      );
    });
  });
});
