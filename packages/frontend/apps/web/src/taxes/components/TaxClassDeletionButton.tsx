'use client';

import { type TaxClass } from '@pimiento/backend-http';

import { DeletionButton } from '../../common/components/DeletionButton.tsx';
import { deleteTaxClass } from '../actions/deleteTaxClass.ts';
import { describeTaxAdministrationFailure } from '../calculations/describeTaxAdministrationFailure.ts';

interface TaxClassDeletionButtonProps {
  taxClass: TaxClass;
}

export function TaxClassDeletionButton({
  taxClass,
}: TaxClassDeletionButtonProps): React.JSX.Element {
  return (
    <DeletionButton
      action={deleteTaxClass}
      describeFailure={describeTaxAdministrationFailure}
      fields={{ storeId: taxClass.storeId, taxClassId: taxClass.id }}
      itemName={taxClass.name}
      prompt={`Delete “${taxClass.name}”? Categories with it lose it and inherit the one above them, if any.`}
    />
  );
}
