import Form from 'next/form';
import Link from 'next/link';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { TextField } from '../../common/components/TextField.tsx';
import { LIVE_SEARCH_MINIMUM_LENGTH } from '../../common/models/liveSearchLimits.ts';
import { MAXIMUM_TAX_NAME_LENGTH } from '../models/taxAdministrationLimits.ts';

interface TaxClassSearchFormProps {
  nameLike: string | undefined;
  path: string;
}

export function TaxClassSearchForm({
  nameLike,
  path,
}: TaxClassSearchFormProps): React.JSX.Element {
  return (
    <Form action={path} className="space-y-4" key={nameLike ?? ''}>
      <TextField
        autoComplete="off"
        defaultValue={nameLike ?? ''}
        hint="At least 3 characters."
        label="Find a tax class"
        maxLength={MAXIMUM_TAX_NAME_LENGTH}
        minLength={LIVE_SEARCH_MINIMUM_LENGTH}
        name="nameLike"
        type="search"
      />
      <div className="flex flex-wrap gap-2">
        <button className={buildButtonClassName('secondary')} type="submit">
          Search
        </button>
        {nameLike === undefined ? null : (
          <Link className={buildButtonClassName('secondary')} href={path}>
            Show all
          </Link>
        )}
      </div>
    </Form>
  );
}
