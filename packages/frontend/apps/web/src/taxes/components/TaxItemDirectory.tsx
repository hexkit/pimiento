import { ChevronRight, Receipt } from 'lucide-react';
import Link from 'next/link';

import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteTaxItem } from '../actions/deleteTaxItem.ts';
import { buildTaxItemHref } from '../calculations/buildTaxItemHref.ts';
import { taxItemNouns } from '../data/taxItemNouns.ts';
import { taxItemSegments } from '../data/taxItemSegments.ts';
import { type TaxItem } from '../models/TaxItem.ts';
import { type TaxItemKind } from '../models/TaxItemKind.ts';
import { type TaxItemPage } from '../models/TaxItemPage.ts';
import { TaxDeletionButton } from './TaxDeletionButton.tsx';
import { TaxItemNameSearch } from './TaxItemNameSearch.tsx';

interface TaxItemDirectoryProps {
  creationForm: React.ReactNode;
  description: string;
  emptyMessage: React.ReactNode;
  heading: string;
  kind: TaxItemKind;
  storeId: string;
  taxItemPage: TaxItemPage<TaxItem>;
}

const DELETION_PROMPT_ENDS: Readonly<Record<TaxItemKind, string>> = {
  tax: ' with its tax rules',
  taxRequirement: '',
  taxZone: '',
};
const FIRST_PAGE: number = 1;

export function TaxItemDirectory({
  creationForm,
  description,
  emptyMessage,
  heading,
  kind,
  storeId,
  taxItemPage,
}: TaxItemDirectoryProps): React.JSX.Element {
  const { plural, singular }: { plural: string; singular: string } =
    taxItemNouns[kind];

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel description={description} heading={heading} isWide>
        {taxItemPage.items.length === 0 ? (
          <div className="text-sm text-stone-600">
            {taxItemPage.page > FIRST_PAGE
              ? `There are no more ${plural}.`
              : emptyMessage}
          </div>
        ) : (
          <ul className="divide-y divide-stone-200">
            {taxItemPage.items.map(
              ({ id, name }: TaxItem): React.JSX.Element => (
                <li
                  className="flex flex-wrap items-center justify-between gap-4 py-3"
                  key={id}
                >
                  <Link
                    className="group flex min-w-0 flex-1 items-center gap-3"
                    href={buildTaxItemHref(storeId, kind, id)}
                  >
                    <Receipt
                      aria-hidden
                      className="size-5 shrink-0 text-pepper-600"
                    />
                    <span className="min-w-0 flex-1 font-medium break-all group-hover:text-purple-700">
                      {name}
                    </span>
                    <ChevronRight
                      aria-hidden
                      className="size-4 shrink-0 text-stone-400 group-hover:text-purple-700"
                    />
                  </Link>
                  <TaxDeletionButton
                    action={deleteTaxItem}
                    fields={{ id, kind, storeId }}
                    itemName={name}
                    prompt={`Delete “${name}”${DELETION_PROMPT_ENDS[kind]}?`}
                  />
                </li>
              ),
            )}
          </ul>
        )}
        <PageNavigation
          hasNextPage={taxItemPage.items.length === taxItemPage.pageSize}
          label={`${heading} pages`}
          page={taxItemPage.page}
          path={buildStoreSectionHref(storeId, taxItemSegments[kind])}
        />
      </Panel>
      <div className="space-y-6 self-start">
        <Panel heading={`Find a ${singular}`}>
          <TaxItemNameSearch kind={kind} storeId={storeId} />
        </Panel>
        <Panel heading={`New ${singular}`}>{creationForm}</Panel>
      </div>
    </div>
  );
}
