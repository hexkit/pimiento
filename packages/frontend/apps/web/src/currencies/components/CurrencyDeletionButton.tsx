'use client';

import { type Currency } from '@pimiento/backend-http';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { deleteCurrency } from '../actions/deleteCurrency.ts';
import { describeCurrencyAdministrationFailure } from '../calculations/describeCurrencyAdministrationFailure.ts';

interface CurrencyDeletionButtonProps {
  currency: Currency;
}

export function CurrencyDeletionButton({
  currency,
}: CurrencyDeletionButtonProps): React.JSX.Element {
  return (
    <DeletionButton
      action={deleteCurrency}
      describeFailure={describeCurrencyAdministrationFailure}
      fields={{ code: currency.code }}
      itemName={currency.name}
      prompt={`Delete “${currency.name}”? A currency that a price or a price region uses cannot be deleted.`}
    />
  );
}
