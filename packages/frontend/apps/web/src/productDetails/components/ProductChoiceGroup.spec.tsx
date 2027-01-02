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
import { renderToString } from 'react-dom/server';

import { ProductChoiceGroup } from './ProductChoiceGroup.tsx';

describe(ProductChoiceGroup, () => {
  let onChooseMock: Mock<(value: string) => void>;

  beforeAll(() => {
    onChooseMock = vitest.fn();
  });

  function buildGroup(): React.JSX.Element {
    return (
      <ProductChoiceGroup
        choices={[
          { isAvailable: true, label: 'M', value: 'medium' },
          { isAvailable: false, label: 'L', value: 'large' },
        ]}
        chosenValue="medium"
        label="Size"
        name="size"
        onChoose={onChooseMock}
      />
    );
  }

  describe('when the HTML of the server is clicked', () => {
    let container: HTMLElement;

    beforeAll(async () => {
      container = document.createElement('div');
      container.innerHTML = renderToString(buildGroup());
      document.body.append(container);

      await userEvent.click(
        screen.getByRole('radio', { name: 'L (unavailable)' }),
      );
    });

    afterAll(() => {
      container.remove();
    });

    it('should keep the chosen value checked', () => {
      expect(
        screen.getByRole<HTMLInputElement>('radio', { name: 'M' }).checked,
      ).toBe(true);
    });
  });

  describe('having a chosen value and an unavailable one', () => {
    describe('when the unavailable one is clicked', () => {
      beforeAll(async () => {
        render(buildGroup());

        await userEvent.click(
          screen.getByRole('radio', { name: 'L (unavailable)' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render a group with the chosen value checked', () => {
        expect(screen.getByRole('group', { name: 'Size' })).toBeDefined();
        expect(
          screen.getByRole<HTMLInputElement>('radio', { name: 'M' }).checked,
        ).toBe(true);
      });

      it('should call onChoose() with its value', () => {
        expect(onChooseMock).toHaveBeenCalledExactlyOnceWith('large');
      });
    });
  });
});
