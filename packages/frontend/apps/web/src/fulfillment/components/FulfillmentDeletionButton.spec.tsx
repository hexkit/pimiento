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
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { type FulfillmentChangeState } from '../models/FulfillmentChangeState.ts';
import { FulfillmentDeletionButton } from './FulfillmentDeletionButton.tsx';

describe(FulfillmentDeletionButton, () => {
  describe('when called', () => {
    let actionMock: Mock<() => Promise<FulfillmentChangeState>>;

    beforeAll(() => {
      actionMock = vitest.fn();

      render(
        <FulfillmentDeletionButton
          action={actionMock}
          fields={{ storeId: 'store-id' }}
          itemName="Home"
          prompt="Delete “Home”?"
        />,
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render DeletionButton with the fulfillment failure messages', () => {
      expect((DeletionButton as Mock).mock.calls[0]?.[0]).toStrictEqual({
        action: actionMock,
        describeFailure: describeFulfillmentAdministrationFailure,
        fields: { storeId: 'store-id' },
        itemName: 'Home',
        prompt: 'Delete “Home”?',
      });
    });
  });
});
