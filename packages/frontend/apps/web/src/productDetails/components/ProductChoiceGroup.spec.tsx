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

import { ProductChoiceGroup } from './ProductChoiceGroup.tsx';

describe(ProductChoiceGroup, () => {
  let onChooseMock: Mock<(value: string) => void>;

  beforeAll(() => {
    onChooseMock = vitest.fn();
  });

  describe('having a chosen value and an unavailable one', () => {
    describe('when the unavailable one is clicked', () => {
      beforeAll(async () => {
        render(
          <ProductChoiceGroup
            choices={[
              { isAvailable: true, label: 'M', value: 'medium' },
              { isAvailable: false, label: 'L', value: 'large' },
            ]}
            chosenValue="medium"
            label="Size"
            name="size"
            onChoose={onChooseMock}
          />,
        );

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
