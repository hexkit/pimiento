import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../../common/components/DeletionButton.tsx'), () => ({
  DeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render } from '@testing-library/react';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { type DeletionState } from '../../common/models/DeletionState.ts';
import { describeProductAdministrationFailure } from '../calculations/describeProductAdministrationFailure.ts';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';

describe(ProductDeletionButton, () => {
  describe('when called', () => {
    let actionMock: Mock<() => Promise<DeletionState>>;

    beforeAll(() => {
      actionMock = vitest.fn();

      render(
        <ProductDeletionButton
          action={actionMock}
          fields={{ storeId: 'store-id' }}
          itemName="Winter"
          prompt="Delete “Winter”?"
        />,
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render DeletionButton with the product failure messages', () => {
      expect((DeletionButton as Mock).mock.calls[0]?.[0]).toStrictEqual({
        action: actionMock,
        describeFailure: describeProductAdministrationFailure,
        fields: { storeId: 'store-id' },
        itemName: 'Winter',
        prompt: 'Delete “Winter”?',
      });
    });
  });
});
