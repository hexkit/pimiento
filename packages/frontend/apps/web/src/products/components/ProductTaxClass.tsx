import { type EffectiveTaxClass, type TaxClass } from '@pimiento/backend-http';

import { type SelectChoice } from '../../common/models/SelectChoice.ts';

interface ProductTaxClassProps {
  categoryChoices: readonly SelectChoice[];
  effectiveTaxClass: EffectiveTaxClass | null;
  taxClass: TaxClass | undefined;
}

function describeTaxClass(
  taxClass: TaxClass | undefined,
  categoryPath: string | undefined,
): string {
  if (taxClass === undefined) {
    return 'None. This product gets the general tax rules.';
  }

  return categoryPath === undefined
    ? taxClass.name
    : `${taxClass.name}, from ${categoryPath}`;
}

export function ProductTaxClass({
  categoryChoices,
  effectiveTaxClass,
  taxClass,
}: ProductTaxClassProps): React.JSX.Element {
  const categoryPath: string | undefined = categoryChoices.find(
    ({ value }: SelectChoice): boolean =>
      value === effectiveTaxClass?.productCategoryId,
  )?.label;

  return (
    <div className="space-y-1.5">
      <p className="text-sm font-semibold text-stone-800">Tax class</p>
      <p className="text-sm break-words text-stone-700">
        {describeTaxClass(taxClass, categoryPath)}
      </p>
      <p className="text-xs text-stone-500">
        It comes from the saved categories of the product. The most specific one
        wins.
      </p>
    </div>
  );
}
