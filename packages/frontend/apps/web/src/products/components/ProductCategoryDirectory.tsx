import {
  type ProductCategory,
  type ProductCategoryAncestor,
  type TaxClass,
} from '@pimiento/backend-http';
import { FolderTree } from 'lucide-react';
import Link from 'next/link';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { EditDisclosure } from '../../common/components/EditDisclosure.tsx';
import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { deleteProductCategory } from '../actions/deleteProductCategory.ts';
import { buildProductCategoryPath } from '../calculations/buildProductCategoryPath.ts';
import { describeNoMatches } from '../calculations/describeNoMatches.ts';
import { type ProductCategoryAdministration } from '../models/ProductCategoryAdministration.ts';
import { type ProductCategoryListFilter } from '../models/ProductCategoryListFilter.ts';
import { ProductBadge } from './ProductBadge.tsx';
import { ProductCategoryForm } from './ProductCategoryForm.tsx';
import { ProductCategorySearchForm } from './ProductCategorySearchForm.tsx';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';

interface ProductCategoryDirectoryProps {
  administration: ProductCategoryAdministration;
  filter: ProductCategoryListFilter;
  storeId: string;
}

const FIRST_PAGE: number = 1;

function describeEmptyPage(
  page: number,
  { parentCategoryId, searchText }: ProductCategoryListFilter,
): string {
  if (page > FIRST_PAGE) {
    return 'There are no more categories.';
  }

  if (parentCategoryId !== undefined) {
    return 'This category has no subcategories.';
  }

  return searchText === undefined
    ? 'This store has no categories yet. Create the first one.'
    : describeNoMatches('categories', searchText);
}

function buildPageQuery({
  parentCategoryId,
  searchText,
}: ProductCategoryListFilter): Record<string, string> {
  return {
    ...(parentCategoryId === undefined ? {} : { parent: parentCategoryId }),
    ...(searchText === undefined ? {} : { search: searchText }),
  };
}

function buildDeletionPrompt(
  categoryPath: string,
  effectiveTaxClass: TaxClass | undefined,
): string {
  const question: string = `Delete “${categoryPath}”?`;

  return effectiveTaxClass === undefined
    ? question
    : `${question} Its products no longer get the tax class “${effectiveTaxClass.name}” through it.`;
}

function describeTaxClass(
  effectiveTaxClass: TaxClass,
  source: ProductCategoryAncestor | undefined,
): string {
  return source === undefined
    ? `Tax class: ${effectiveTaxClass.name}`
    : `Tax class: ${effectiveTaxClass.name}, inherited from ${source.name}`;
}

export function ProductCategoryDirectory({
  administration: { categoryPage, taxClasses },
  filter,
  storeId,
}: ProductCategoryDirectoryProps): React.JSX.Element {
  const path: string = buildStoreSectionHref(storeId, 'products/categories');

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel
        description="How shoppers browse this store. A category can be inside another. Sorted by rank, then by name."
        heading="Categories"
        isWide
      >
        {filter.parentCategoryId === undefined ? null : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-stone-600">
              Only the categories directly under one.
            </p>
            <Link className={buildButtonClassName('secondary')} href={path}>
              Show all
            </Link>
          </div>
        )}
        {categoryPage.items.length === 0 ? (
          <p className="text-sm text-stone-600">
            {describeEmptyPage(categoryPage.page, filter)}
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {categoryPage.items.map(
              (category: ProductCategory): React.JSX.Element => {
                const categoryPath: string = buildProductCategoryPath(category);
                const effectiveTaxClass: TaxClass | undefined = taxClasses.find(
                  (taxClass: TaxClass): boolean =>
                    taxClass.id === category.effectiveTaxClass?.taxClassId,
                );
                const taxClassSource: ProductCategoryAncestor | undefined =
                  category.ancestors.find(
                    (ancestor: ProductCategoryAncestor): boolean =>
                      ancestor.id ===
                      category.effectiveTaxClass?.productCategoryId,
                  );

                return (
                  <li className="space-y-3 py-3" key={category.id}>
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <FolderTree
                          aria-hidden
                          className="size-5 shrink-0 text-pepper-600"
                        />
                        <div className="min-w-0 space-y-1">
                          <p className="font-medium break-all">
                            {categoryPath}
                          </p>
                          <p className="text-xs break-all text-stone-500">
                            {category.handle}
                          </p>
                          <div className="flex flex-wrap gap-1.5">
                            <ProductBadge
                              tone={category.isActive ? 'positive' : 'neutral'}
                            >
                              {category.isActive ? 'Active' : 'Inactive'}
                            </ProductBadge>
                            {category.isInternal ? (
                              <ProductBadge tone="warning">
                                Internal
                              </ProductBadge>
                            ) : null}
                            {effectiveTaxClass === undefined ? null : (
                              <ProductBadge tone="neutral">
                                {describeTaxClass(
                                  effectiveTaxClass,
                                  taxClassSource,
                                )}
                              </ProductBadge>
                            )}
                          </div>
                        </div>
                      </div>
                      <ProductDeletionButton
                        action={deleteProductCategory}
                        fields={{ productCategoryId: category.id, storeId }}
                        itemName={categoryPath}
                        prompt={buildDeletionPrompt(
                          categoryPath,
                          effectiveTaxClass,
                        )}
                      />
                    </div>
                    <Link
                      aria-label={`Show the subcategories of ${categoryPath}`}
                      className="text-sm font-semibold text-pepper-700 underline"
                      href={{ pathname: path, query: { parent: category.id } }}
                    >
                      Show subcategories
                    </Link>
                    <EditDisclosure itemName={categoryPath}>
                      <ProductCategoryForm
                        productCategory={category}
                        storeId={storeId}
                        taxClasses={taxClasses}
                      />
                    </EditDisclosure>
                  </li>
                );
              },
            )}
          </ul>
        )}
        <PageNavigation
          hasNextPage={categoryPage.items.length === categoryPage.pageSize}
          label="Categories pages"
          page={categoryPage.page}
          path={path}
          query={buildPageQuery(filter)}
        />
      </Panel>
      <div className="space-y-6 self-start">
        <Panel heading="Search categories">
          <ProductCategorySearchForm
            path={path}
            searchText={filter.searchText}
          />
        </Panel>
        <Panel heading="New category">
          <ProductCategoryForm storeId={storeId} taxClasses={taxClasses} />
        </Panel>
      </div>
    </div>
  );
}
