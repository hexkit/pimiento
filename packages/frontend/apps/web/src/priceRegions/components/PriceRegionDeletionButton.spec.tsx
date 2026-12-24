import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('../actions/deletePriceRegion.ts'), () => ({
  deletePriceRegion: vitest.fn(),
}));
vitest.mock(import('../../common/components/DeletionButton.tsx'), () => ({
  DeletionButton: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render } from '@testing-library/react';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { deletePriceRegion } from '../actions/deletePriceRegion.ts';
import { describePriceRegionAdministrationFailure } from '../calculations/describePriceRegionAdministrationFailure.ts';
import { PriceRegionFixtures } from '../fixtures/PriceRegionFixtures.ts';
import { PriceRegionDeletionButton } from './PriceRegionDeletionButton.tsx';

describe(PriceRegionDeletionButton, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(
        <PriceRegionDeletionButton priceRegion={PriceRegionFixtures.any} />,
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render DeletionButton for the price region', () => {
      expect((DeletionButton as Mock).mock.calls[0]?.[0]).toStrictEqual({
        action: deletePriceRegion,
        describeFailure: describePriceRegionAdministrationFailure,
        fields: {
          priceRegionId: PriceRegionFixtures.any.id,
          storeId: PriceRegionFixtures.any.storeId,
        },
        itemName: PriceRegionFixtures.any.name,
        prompt: `Delete “${PriceRegionFixtures.any.name}”?`,
      });
    });
  });
});
