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

import { Modal } from './Modal.tsx';

describe(Modal, () => {
  let onCloseMock: Mock<() => void>;
  let showModalMock: Mock<() => void>;

  function renderModal(): void {
    render(
      <Modal heading="Add tags" onClose={onCloseMock}>
        {(): React.JSX.Element => <p>Content</p>}
      </Modal>,
    );
  }

  beforeAll(() => {
    onCloseMock = vitest.fn<() => void>();
    showModalMock = vitest.fn(function (this: HTMLDialogElement): void {
      this.open = true;
    });

    // jsdom does not implement the methods of a dialog.
    HTMLDialogElement.prototype.showModal = showModalMock;
    HTMLDialogElement.prototype.close = function (
      this: HTMLDialogElement,
    ): void {
      this.open = false;
      this.dispatchEvent(new Event('close'));
    };
  });

  describe('when called', () => {
    beforeAll(() => {
      renderModal();
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should open as a modal dialog named after its heading', () => {
      expect(showModalMock).toHaveBeenCalledExactlyOnceWith();
      expect(screen.getByRole('dialog', { name: 'Add tags' })).toBeDefined();
    });

    it('should render its content', () => {
      expect(screen.getByText('Content')).toBeDefined();
    });

    it('should not call onClose()', () => {
      expect(onCloseMock).not.toHaveBeenCalled();
    });
  });

  describe('when called inside a form', () => {
    beforeAll(() => {
      render(
        <form aria-label="Category">
          <Modal heading="Choose" onClose={onCloseMock}>
            {(): React.JSX.Element => <input aria-label="Name" name="search" />}
          </Modal>
        </form>,
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should keep its fields out of the form', () => {
      expect(screen.getByLabelText<HTMLInputElement>('Name').form).toBeNull();
    });
  });

  describe('having content that closes it', () => {
    describe('when the content closes it', () => {
      beforeAll(async () => {
        render(
          <Modal heading="Choose" onClose={onCloseMock}>
            {(close: () => void): React.JSX.Element => (
              <button onClick={close} type="button">
                Choose this
              </button>
            )}
          </Modal>,
        );

        await userEvent.click(
          screen.getByRole('button', { name: 'Choose this' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should call onClose()', () => {
        expect(onCloseMock).toHaveBeenCalledTimes(1);
      });
    });
  });

  describe('when "Done" is clicked', () => {
    beforeAll(async () => {
      renderModal();

      await userEvent.click(screen.getByRole('button', { name: 'Done' }));
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should call onClose()', () => {
      expect(onCloseMock).toHaveBeenCalledTimes(1);
    });
  });
});
