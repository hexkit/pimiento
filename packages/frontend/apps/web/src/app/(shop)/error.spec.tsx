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

import ShopError from './error.tsx';

describe(ShopError, () => {
  describe('when "Try again" is clicked', () => {
    let retryMock: Mock<() => void>;

    beforeAll(async () => {
      retryMock = vitest.fn();

      render(<ShopError retry={retryMock} />);

      await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    });

    afterAll(() => {
      cleanup();
    });

    it('should say that the last change may be saved', () => {
      expect(screen.getByRole('alert').textContent).toContain(
        'A change you have just made may be saved',
      );
    });

    it('should read the page again', () => {
      expect(retryMock).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
