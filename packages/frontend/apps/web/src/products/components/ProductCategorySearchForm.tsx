import Form from 'next/form';
import Link from 'next/link';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { TextField } from '../../common/components/TextField.tsx';
import { MAXIMUM_PRODUCT_CATEGORY_NAME_LENGTH } from '../models/productAdministrationLimits.ts';

interface ProductCategorySearchFormProps {
  path: string;
  searchText: string | undefined;
}

export function ProductCategorySearchForm({
  path,
  searchText,
}: ProductCategorySearchFormProps): React.JSX.Element {
  return (
    <Form action={path} className="space-y-4" key={searchText ?? ''}>
      <TextField
        autoComplete="off"
        defaultValue={searchText ?? ''}
        hint="With 1 or 2 characters, only an exact name matches."
        label="Find a category"
        maxLength={MAXIMUM_PRODUCT_CATEGORY_NAME_LENGTH}
        name="search"
        type="search"
      />
      <div className="flex flex-wrap gap-2">
        <button className={buildButtonClassName('secondary')} type="submit">
          Search
        </button>
        {searchText === undefined ? null : (
          <Link className={buildButtonClassName('secondary')} href={path}>
            Show all
          </Link>
        )}
      </div>
    </Form>
  );
}
