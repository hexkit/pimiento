'use client';

import { useMemo } from 'react';

import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { addProductRelation } from '../actions/addProductRelation.ts';
import { searchProductRelationsByText } from '../actions/searchProductRelationsByText.ts';
import {
  type ProductRelation,
  type ProductRelationKind,
  type ProductRelationPage,
} from '../models/ProductRelation.ts';
import { ProductRelationButton } from './ProductRelationButton.tsx';
import { ProductRelationSearchList } from './ProductRelationSearchList.tsx';

interface ProductRelationSearchProps {
  kind: ProductRelationKind;
  productId: string;
  relatedIds: readonly string[];
  storeId: string;
}

export function ProductRelationSearch({
  kind,
  productId,
  relatedIds,
  storeId,
}: ProductRelationSearchProps): React.JSX.Element {
  const searchStoreRelations: (
    text: string | undefined,
    page: number,
  ) => Promise<HttpApiResult<ProductRelationPage>> = useMemo(
    () => searchProductRelationsByText.bind(null, storeId, kind),
    [kind, storeId],
  );

  return (
    <ProductRelationSearchList
      kind={kind}
      renderAction={(relation: ProductRelation): React.JSX.Element =>
        relatedIds.includes(relation.id) ? (
          <span className="px-5 py-2.5 text-sm text-stone-500">Added</span>
        ) : (
          <ProductRelationButton
            action={addProductRelation}
            kind={kind}
            label="Add"
            productId={productId}
            relation={relation}
            storeId={storeId}
          />
        )
      }
      search={searchStoreRelations}
    />
  );
}
