import { StoreSubsectionNav } from '../../stores/components/StoreSubsectionNav.tsx';
import { productSections } from '../data/productSections.ts';

interface ProductSectionNavProps {
  storeId: string;
}

export function ProductSectionNav({
  storeId,
}: ProductSectionNavProps): React.JSX.Element {
  return (
    <StoreSubsectionNav
      label="Product sections"
      storeId={storeId}
      subsections={productSections}
    />
  );
}
