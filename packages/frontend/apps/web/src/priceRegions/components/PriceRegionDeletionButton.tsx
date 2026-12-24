'use client';

import { type PriceRegion } from '@pimiento/backend-http';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { deletePriceRegion } from '../actions/deletePriceRegion.ts';
import { describePriceRegionAdministrationFailure } from '../calculations/describePriceRegionAdministrationFailure.ts';

interface PriceRegionDeletionButtonProps {
  priceRegion: PriceRegion;
}

export function PriceRegionDeletionButton({
  priceRegion,
}: PriceRegionDeletionButtonProps): React.JSX.Element {
  return (
    <DeletionButton
      action={deletePriceRegion}
      describeFailure={describePriceRegionAdministrationFailure}
      fields={{ priceRegionId: priceRegion.id, storeId: priceRegion.storeId }}
      itemName={priceRegion.name}
      prompt={`Delete “${priceRegion.name}”?`}
    />
  );
}
