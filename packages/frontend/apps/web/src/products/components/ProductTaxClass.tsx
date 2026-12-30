import { type ProductCategory, type TaxClass } from '@pimiento/backend-http';

import { buildProductCategoryPath } from '../calculations/buildProductCategoryPath.ts';

interface ProductTaxClassProps {
  category: ProductCategory | undefined;
  taxClass: TaxClass | undefined;
}

function describeTaxClass(
  taxClass: TaxClass | undefined,
  category: ProductCategory | undefined,
): string {
  if (taxClass === undefined) {
    return 'None. This product gets the general tax rules.';
  }

  return category === undefined
    ? taxClass.name
    : `${taxClass.name}, from ${buildProductCategoryPath(category)}`;
}

export function ProductTaxClass({
  category,
  taxClass,
}: ProductTaxClassProps): React.JSX.Element {
  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold text-stone-800">Tax class</p>
      <p className="text-sm break-words text-stone-700">
        {describeTaxClass(taxClass, category)}
      </p>
      <p className="text-xs text-stone-500">
        It comes from the categories of the product. The most specific one wins.
      </p>
    </div>
  );
}
