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

import AdminError from './error.tsx';

describe(AdminError, () => {
  describe('when "Try again" is clicked', () => {
    let resetMock: Mock<() => void>;

    beforeAll(async () => {
      resetMock = vitest.fn();

      render(<AdminError reset={resetMock} />);

      await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    });

    afterAll(() => {
      cleanup();
    });

    it('should call reset()', () => {
      expect(resetMock).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
