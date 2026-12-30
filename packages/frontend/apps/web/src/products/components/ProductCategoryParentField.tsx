'use client';

import { type ProductCategory } from '@pimiento/backend-http';
import { useId, useMemo, useState } from 'react';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Modal } from '../../common/components/Modal.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchParentCategoriesByText } from '../actions/searchParentCategoriesByText.ts';
import { findParentCategory } from '../calculations/findParentCategory.ts';
import {
  type ParentCategoryChoice,
  type ParentCategoryChoicePage,
} from '../models/ParentCategoryChoice.ts';
import { type ProductRelation } from '../models/ProductRelation.ts';
import { ProductRelationSearchList } from './ProductRelationSearchList.tsx';

interface ProductCategoryParentFieldProps {
  productCategory: ProductCategory | undefined;
  storeId: string;
}

export function ProductCategoryParentField({
  productCategory,
  storeId,
}: ProductCategoryParentFieldProps): React.JSX.Element {
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [parent, setParent] = useState<ProductRelation | undefined>(
    productCategory === undefined
      ? undefined
      : findParentCategory(productCategory),
  );
  const labelId: string = useId();
  const productCategoryId: string | undefined = productCategory?.id;
  const searchParents: (
    text: string | undefined,
    page: number,
  ) => Promise<HttpApiResult<ParentCategoryChoicePage>> = useMemo(
    () => searchParentCategoriesByText.bind(null, storeId, productCategoryId),
    [productCategoryId, storeId],
  );

  return (
    <div aria-labelledby={labelId} className="space-y-1.5" role="group">
      <p className="text-sm font-semibold text-stone-800" id={labelId}>
        Parent category
      </p>
      <input name="parentCategoryId" type="hidden" value={parent?.id ?? ''} />
      <p className="text-sm wrap-anywhere text-stone-600">
        {parent?.label ?? 'None, a top category'}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          className={buildButtonClassName('secondary')}
          onClick={() => {
            setIsOpen(true);
          }}
          type="button"
        >
          {parent === undefined ? 'Choose a parent' : 'Change parent'}
        </button>
        {parent === undefined ? null : (
          <button
            className={buildButtonClassName('secondary')}
            onClick={() => {
              setParent(undefined);
            }}
            type="button"
          >
            Remove parent
          </button>
        )}
      </div>
      {isOpen ? (
        <Modal
          heading="Choose the parent category"
          onClose={() => {
            setIsOpen(false);
          }}
        >
          {(close: () => void): React.JSX.Element => (
            <ProductRelationSearchList
              kind="category"
              renderAction={(choice: ParentCategoryChoice): React.JSX.Element =>
                choice.isPossibleParent ? (
                  <button
                    aria-label={`Choose ${choice.label}`}
                    className={buildButtonClassName('secondary')}
                    onClick={() => {
                      setParent({ id: choice.id, label: choice.label });
                      close();
                    }}
                    type="button"
                  >
                    Choose
                  </button>
                ) : (
                  <span className="px-5 py-2.5 text-sm text-stone-500">
                    {choice.id === productCategoryId
                      ? 'This category'
                      : 'Below this category'}
                  </span>
                )
              }
              search={searchParents}
            />
          )}
        </Modal>
      ) : null}
    </div>
  );
}
