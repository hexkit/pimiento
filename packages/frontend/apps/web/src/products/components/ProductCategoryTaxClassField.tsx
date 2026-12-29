import { type ProductCategory, type TaxClass } from '@pimiento/backend-http';
import Link from 'next/link';

import { SelectField } from '../../common/components/SelectField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';

interface ProductCategoryTaxClassFieldProps {
  productCategory: ProductCategory | undefined;
  storeId: string;
  taxClasses: readonly TaxClass[];
}

const NONE_CHOICE: SelectChoice = { label: 'None', value: '' };

export function ProductCategoryTaxClassField({
  productCategory,
  storeId,
  taxClasses,
}: ProductCategoryTaxClassFieldProps): React.JSX.Element {
  if (taxClasses.length === 0) {
    return (
      <div className="space-y-1.5">
        <p className="text-sm font-semibold text-stone-800">Tax class</p>
        <p className="text-sm text-stone-600">
          This store has no tax classes yet.{' '}
          <Link
            className="font-semibold underline"
            href={buildStoreSectionHref(storeId, 'taxes/classes')}
          >
            Create a tax class
          </Link>
        </p>
      </div>
    );
  }

  return (
    <SelectField
      choices={[
        NONE_CHOICE,
        ...taxClasses.map(({ id, name }: TaxClass): SelectChoice => ({
          label: name,
          value: id,
        })),
      ]}
      defaultValue={productCategory?.taxClassId ?? ''}
      hint="Its subcategories and products use it too, unless a more specific category has another. With none, the category inherits the one above it, if any."
      isRequired={false}
      label="Tax class"
      name="taxClassId"
    />
  );
}
