import { type ProductCategory, type TaxClass } from '@pimiento/backend-http';
import { FolderTree } from 'lucide-react';

import { EditDisclosure } from '../../common/components/EditDisclosure.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { deleteProductCategory } from '../actions/deleteProductCategory.ts';
import { buildProductCategoryBranches } from '../calculations/buildProductCategoryBranches.ts';
import { buildProductCategoryChoices } from '../calculations/buildProductCategoryChoices.ts';
import { type ProductCategoryAdministration } from '../models/ProductCategoryAdministration.ts';
import { type ProductCategoryBranch } from '../models/ProductCategoryBranch.ts';
import { ProductBadge } from './ProductBadge.tsx';
import { ProductCategoryForm } from './ProductCategoryForm.tsx';
import { ProductDeletionButton } from './ProductDeletionButton.tsx';

interface ProductCategoryDirectoryProps {
  administration: ProductCategoryAdministration;
  storeId: string;
}

const INDENTATION_REMS_PER_LEVEL: number = 1.5;

function listPossibleParents(
  branches: readonly ProductCategoryBranch[],
  category: ProductCategory,
): ProductCategoryBranch[] {
  return branches.filter(
    (branch: ProductCategoryBranch): boolean =>
      branch.category.id !== category.id &&
      !branch.ancestors.includes(category),
  );
}

function buildDeletionPrompt(
  category: ProductCategory,
  effectiveTaxClass: TaxClass | undefined,
): string {
  const question: string = `Delete “${category.name}”?`;

  return effectiveTaxClass === undefined
    ? question
    : `${question} Its products no longer get the tax class “${effectiveTaxClass.name}” through it.`;
}

function describeTaxClass(
  effectiveTaxClass: TaxClass,
  source: ProductCategory | undefined,
): string {
  return source === undefined
    ? `Tax class: ${effectiveTaxClass.name}`
    : `Tax class: ${effectiveTaxClass.name}, inherited from ${source.name}`;
}

export function ProductCategoryDirectory({
  administration: { categories, taxClasses },
  storeId,
}: ProductCategoryDirectoryProps): React.JSX.Element {
  const branches: ProductCategoryBranch[] =
    buildProductCategoryBranches(categories);

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel
        description="How shoppers browse this store. A category can have subcategories, sorted by rank and name."
        heading="Categories"
        isWide
      >
        {branches.length === 0 ? (
          <p className="text-sm text-stone-600">
            This store has no categories yet. Create the first one.
          </p>
        ) : (
          <ul className="divide-y divide-stone-200">
            {branches.map(
              ({
                ancestors,
                category,
              }: ProductCategoryBranch): React.JSX.Element => {
                const parentName: string | undefined = ancestors.at(-1)?.name;
                const effectiveTaxClass: TaxClass | undefined = taxClasses.find(
                  (taxClass: TaxClass): boolean =>
                    taxClass.id === category.effectiveTaxClass?.taxClassId,
                );
                const taxClassSource: ProductCategory | undefined =
                  ancestors.find(
                    (ancestor: ProductCategory): boolean =>
                      ancestor.id ===
                      category.effectiveTaxClass?.productCategoryId,
                  );

                return (
                  <li
                    className="space-y-3 py-3"
                    key={category.id}
                    style={{
                      paddingInlineStart: `${String(ancestors.length * INDENTATION_REMS_PER_LEVEL)}rem`,
                    }}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div className="flex min-w-0 flex-1 items-center gap-3">
                        <FolderTree
                          aria-hidden
                          className="size-5 shrink-0 text-pepper-600"
                        />
                        <div className="min-w-0 space-y-1">
                          <p className="font-medium break-all">
                            {category.name}
                          </p>
                          <p className="text-xs break-all text-stone-500">
                            {parentName === undefined
                              ? category.handle
                              : `${category.handle} · under ${parentName}`}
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
                        itemName={category.name}
                        prompt={buildDeletionPrompt(
                          category,
                          effectiveTaxClass,
                        )}
                      />
                    </div>
                    <EditDisclosure itemName={category.name}>
                      <ProductCategoryForm
                        parentChoices={buildProductCategoryChoices(
                          listPossibleParents(branches, category),
                        )}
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
      </Panel>
      <Panel heading="New category">
        <ProductCategoryForm
          parentChoices={buildProductCategoryChoices(branches)}
          storeId={storeId}
          taxClasses={taxClasses}
        />
      </Panel>
    </div>
  );
}
