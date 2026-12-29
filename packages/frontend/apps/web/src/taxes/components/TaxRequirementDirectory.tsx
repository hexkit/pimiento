import { type TaxRequirement } from '@pimiento/backend-http';

import { type TaxItemPage } from '../models/TaxItemPage.ts';
import { TaxItemDirectory } from './TaxItemDirectory.tsx';
import { TaxRequirementForm } from './TaxRequirementForm.tsx';

interface TaxRequirementDirectoryProps {
  storeId: string;
  taxRequirementPage: TaxItemPage<TaxRequirement>;
}

export function TaxRequirementDirectory({
  storeId,
  taxRequirementPage,
}: TaxRequirementDirectoryProps): React.JSX.Element {
  return (
    <TaxItemDirectory
      creationForm={<TaxRequirementForm storeId={storeId} />}
      description="What must be proven before some tax rules apply, such as a valid VAT number. Sorted by name."
      emptyMessage="This store has no tax requirements yet. Most stores need none."
      heading="Tax requirements"
      kind="taxRequirement"
      storeId={storeId}
      taxItemPage={taxRequirementPage}
    />
  );
}
