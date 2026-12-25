import Form from 'next/form';
import Link from 'next/link';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { TextField } from '../../common/components/TextField.tsx';
import { LIVE_SEARCH_MINIMUM_LENGTH } from '../../common/models/liveSearchLimits.ts';
import { MAXIMUM_PRODUCT_TERM_VALUE_LENGTH } from '../models/productAdministrationLimits.ts';
import { type ProductTermKind } from '../models/ProductTerm.ts';

interface ProductTermSearchFormProps {
  kind: ProductTermKind;
  path: string;
  valueLike: string | undefined;
}

export function ProductTermSearchForm({
  kind,
  path,
  valueLike,
}: ProductTermSearchFormProps): React.JSX.Element {
  return (
    <Form action={path} className="space-y-4" key={valueLike ?? ''}>
      <TextField
        autoComplete="off"
        defaultValue={valueLike ?? ''}
        hint="At least 3 characters."
        label={`Find a ${kind}`}
        maxLength={MAXIMUM_PRODUCT_TERM_VALUE_LENGTH}
        minLength={LIVE_SEARCH_MINIMUM_LENGTH}
        name="valueLike"
        type="search"
      />
      <div className="flex flex-wrap gap-2">
        <button className={buildButtonClassName('secondary')} type="submit">
          Search
        </button>
        {valueLike === undefined ? null : (
          <Link className={buildButtonClassName('secondary')} href={path}>
            Show all
          </Link>
        )}
      </div>
    </Form>
  );
}
