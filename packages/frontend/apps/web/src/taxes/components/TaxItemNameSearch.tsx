'use client';

import { Receipt } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchTaxItemsByName } from '../actions/searchTaxItemsByName.ts';
import { buildTaxItemHref } from '../calculations/buildTaxItemHref.ts';
import { describeTaxAdministrationFailure } from '../calculations/describeTaxAdministrationFailure.ts';
import { taxItemNouns } from '../data/taxItemNouns.ts';
import { MAXIMUM_TAX_NAME_LENGTH } from '../models/taxAdministrationLimits.ts';
import { type TaxItem } from '../models/TaxItem.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';

interface TaxItemNameSearchProps {
  kind: TaxItemKind;
  storeId: string;
}

export function TaxItemNameSearch({
  kind,
  storeId,
}: TaxItemNameSearchProps): React.JSX.Element {
  const searchStoreTaxItems: (
    nameLike: string,
  ) => Promise<HttpApiResult<TaxItem[]>> = useMemo(
    () => searchTaxItemsByName.bind(null, storeId, kind),
    [kind, storeId],
  );

  return (
    <LiveSearchField
      describeFailure={describeTaxAdministrationFailure}
      describeNoMatch={(text: string): string =>
        `No ${taxItemNouns[kind].singular} of this store has a name containing “${text}”.`
      }
      hint="Type at least 3 characters of the name to see the first 5 matches."
      label="Name"
      listLabel={`Matching ${taxItemNouns[kind].plural}`}
      maxLength={MAXIMUM_TAX_NAME_LENGTH}
      readItemKey={({ id }: TaxItem): string => id}
      renderItem={({ id, name }: TaxItem): React.JSX.Element => (
        <Link
          className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-purple-50"
          href={buildTaxItemHref(storeId, kind, id)}
        >
          <Receipt aria-hidden className="size-5 shrink-0 text-pepper-600" />
          <span className="font-medium break-all">{name}</span>
        </Link>
      )}
      search={searchStoreTaxItems}
    />
  );
}
