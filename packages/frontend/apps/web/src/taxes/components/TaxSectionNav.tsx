import { StoreSubsectionNav } from '../../stores/components/StoreSubsectionNav.tsx';
import { taxSections } from '../data/taxSections.ts';

interface TaxSectionNavProps {
  storeId: string;
}

export function TaxSectionNav({
  storeId,
}: TaxSectionNavProps): React.JSX.Element {
  return (
    <StoreSubsectionNav
      label="Tax sections"
      storeId={storeId}
      subsections={taxSections}
    />
  );
}
