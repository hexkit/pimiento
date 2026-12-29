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
  DeletionButton: vitest.fn<() => React.JSX.Element>(),
}));

import { cleanup, render } from '@testing-library/react';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { describeTaxAdministrationFailure } from '../calculations/describeTaxAdministrationFailure.ts';
import { TaxDeletionButton } from './TaxDeletionButton.tsx';

describe(TaxDeletionButton, () => {
  describe('when called', () => {
    let actionMock: Mock;

    beforeAll(() => {
      actionMock = vitest.fn();
      render(
        <TaxDeletionButton
          action={actionMock}
          fields={{ id: 'id' }}
          itemName="VAT"
          prompt="Delete “VAT”?"
        />,
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render DeletionButton with the tax failures', () => {
      expect((DeletionButton as Mock).mock.calls[0]?.[0]).toStrictEqual({
        action: actionMock,
        describeFailure: describeTaxAdministrationFailure,
        fields: { id: 'id' },
        itemName: 'VAT',
        prompt: 'Delete “VAT”?',
      });
    });
  });
});
