import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/deleteTaxClass.ts'), () => ({
  deleteTaxClass: vitest.fn(),
}));
vitest.mock(import('../../common/components/DeletionButton.tsx'), () => ({
  DeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render } from '@testing-library/react';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { deleteTaxClass } from '../actions/deleteTaxClass.ts';
import { describeTaxAdministrationFailure } from '../calculations/describeTaxAdministrationFailure.ts';
import { TaxClassFixtures } from '../fixtures/TaxClassFixtures.ts';
import { TaxClassDeletionButton } from './TaxClassDeletionButton.tsx';

describe(TaxClassDeletionButton, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<TaxClassDeletionButton taxClass={TaxClassFixtures.any} />);
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render DeletionButton for the tax class', () => {
      expect((DeletionButton as Mock).mock.calls[0]?.[0]).toStrictEqual({
        action: deleteTaxClass,
        describeFailure: describeTaxAdministrationFailure,
        fields: {
          storeId: TaxClassFixtures.any.storeId,
          taxClassId: TaxClassFixtures.any.id,
        },
        itemName: TaxClassFixtures.any.name,
        prompt: `Delete “${TaxClassFixtures.any.name}”? Categories with it lose it and inherit the one above them, if any.`,
      });
    });
  });
});
