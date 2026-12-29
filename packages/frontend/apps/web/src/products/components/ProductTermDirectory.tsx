import { Tag } from 'lucide-react';

import { EditDisclosure } from '../../common/components/EditDisclosure.tsx';
import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteProductTerm } from '../actions/deleteProductTerm.ts';
import {
  type ProductTerm,
  type ProductTermKind,
  type ProductTermPage,
} from '../models/ProductTerm.ts';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';
import { ProductTermForm } from './ProductTermForm.tsx';
import { ProductTermSearchForm } from './ProductTermSearchForm.tsx';

interface ProductTermDirectoryProps {
  kind: ProductTermKind;
  productTermPage: ProductTermPage;
  storeId: string;
  valueLike: string | undefined;
}

interface ProductTermTexts {
  description: string;
  heading: string;
  segment: string;
}

const FIRST_PAGE: number = 1;

const TEXTS: Readonly<Record<ProductTermKind, ProductTermTexts>> = {
  tag: {
    description:
      'Labels to group products, such as Winter. A product can have several. Sorted by name.',
    heading: 'Tags',
    segment: 'products/tags',
  },
  type: {
    description:
      'What a product is, such as Garment. A product has at most one. Sorted by name.',
    heading: 'Types',
    segment: 'products/types',
  },
};

function describeEmptyPage(
  kind: ProductTermKind,
  page: number,
  valueLike: string | undefined,
): string {
  if (page > FIRST_PAGE) {
    return `There are no more ${kind}s.`;
  }

  return valueLike === undefined
    ? `This store has no ${kind}s yet. Create the first one.`
    : `No ${kind} of this store has a name containing “${valueLike}”.`;
}

export function ProductTermDirectory({
  kind,
  productTermPage,
  storeId,
  valueLike,
}: ProductTermDirectoryProps): React.JSX.Element {
  const { description, heading, segment }: ProductTermTexts = TEXTS[kind];
  const path: string = buildStoreSectionHref(storeId, segment);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel description={description} heading={heading} isWide>
        {productTermPage.items.length === 0 ? (
          <p className="text-sm text-stone-600">
            {describeEmptyPage(kind, productTermPage.page, valueLike)}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {productTermPage.items.map(
              (productTerm: ProductTerm): React.JSX.Element => (
                <li className="space-y-3 py-3" key={productTerm.id}>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      <Tag
                        aria-hidden
                        className="size-5 shrink-0 text-pepper-600"
                      />
                      <p className="font-medium break-all">
                        {productTerm.value}
                      </p>
                    </div>
                    <ProductDeletionButton
                      action={deleteProductTerm}
                      fields={{ kind, productTermId: productTerm.id, storeId }}
                      itemName={productTerm.value}
                      prompt={`Delete “${productTerm.value}”?`}
                    />
                  </div>
                  <EditDisclosure itemName={productTerm.value}>
                    <ProductTermForm
                      kind={kind}
                      productTerm={productTerm}
                      storeId={storeId}
                    />
                  </EditDisclosure>
                </li>
              ),
            )}
          </ul>
        )}
        <PageNavigation
          hasNextPage={
            productTermPage.items.length === productTermPage.pageSize
          }
          label={`${heading} pages`}
          page={productTermPage.page}
          path={path}
          {...(valueLike === undefined ? {} : { query: { valueLike } })}
        />
      </Panel>
      <div className="space-y-6 self-start">
        <Panel heading={`Search ${kind}s`}>
          <ProductTermSearchForm
            kind={kind}
            path={path}
            valueLike={valueLike}
          />
        </Panel>
        <Panel heading={`New ${kind}`}>
          <ProductTermForm kind={kind} storeId={storeId} />
        </Panel>
      </div>
    </div>
  );
}
