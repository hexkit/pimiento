import { type TaxClass, type TaxClassPage } from '@pimiento/backend-http';
import { Receipt } from 'lucide-react';

import { EditDisclosure } from '../../common/components/EditDisclosure.tsx';
import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { TaxClassDeletionButton } from './TaxClassDeletionButton.tsx';
import { TaxClassForm } from './TaxClassForm.tsx';
import { TaxClassSearchForm } from './TaxClassSearchForm.tsx';

interface TaxClassDirectoryProps {
  nameLike: string | undefined;
  storeId: string;
  taxClassPage: TaxClassPage;
}

const FIRST_PAGE: number = 1;

function describeEmptyPage(page: number, nameLike: string | undefined): string {
  if (page > FIRST_PAGE) {
    return 'There are no more tax classes.';
  }

  return nameLike === undefined
    ? 'This store has no tax classes yet. Create the first one.'
    : `No tax class of this store has a name containing “${nameLike}”.`;
}

export function TaxClassDirectory({
  nameLike,
  storeId,
  taxClassPage,
}: TaxClassDirectoryProps): React.JSX.Element {
  const path: string = buildStoreSectionHref(storeId, 'taxes/classes');

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel
        description="What an item is for tax purposes, such as Books, which many countries tax less. A tax class changes no tax until a tax rule uses it. Sorted by name."
        heading="Tax classes"
        isWide
      >
        {taxClassPage.items.length === 0 ? (
          <p className="text-sm text-stone-600">
            {describeEmptyPage(taxClassPage.page, nameLike)}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {taxClassPage.items.map((taxClass: TaxClass): React.JSX.Element => (
              <li className="space-y-3 py-3" key={taxClass.id}>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex min-w-0 flex-1 items-center gap-3">
                    <Receipt
                      aria-hidden
                      className="size-5 shrink-0 text-pepper-600"
                    />
                    <p className="font-medium break-all">{taxClass.name}</p>
                  </div>
                  <TaxClassDeletionButton taxClass={taxClass} />
                </div>
                <EditDisclosure itemName={taxClass.name}>
                  <TaxClassForm storeId={storeId} taxClass={taxClass} />
                </EditDisclosure>
              </li>
            ))}
          </ul>
        )}
        <PageNavigation
          hasNextPage={taxClassPage.items.length === taxClassPage.pageSize}
          label="Tax class pages"
          page={taxClassPage.page}
          path={path}
          {...(nameLike === undefined ? {} : { query: { nameLike } })}
        />
      </Panel>
      <div className="space-y-6 self-start">
        <Panel heading="Search tax classes">
          <TaxClassSearchForm nameLike={nameLike} path={path} />
        </Panel>
        <Panel heading="New tax class">
          <TaxClassForm storeId={storeId} />
        </Panel>
      </div>
    </div>
  );
}
