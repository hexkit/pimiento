'use client';

import { type Product } from '@pimiento/backend-http';
import { Shirt } from 'lucide-react';
import Link from 'next/link';
import { useMemo } from 'react';

import { LiveSearchField } from '../../common/components/LiveSearchField.tsx';
import { type HttpApiResult } from '../../http/models/HttpApiResult.ts';
import { searchProductsByTitle } from '../actions/searchProductsByTitle.ts';
import { buildProductHref } from '../calculations/buildProductHref.ts';
import { describeProductAdministrationFailure } from '../calculations/describeProductAdministrationFailure.ts';
import { MAXIMUM_PRODUCT_TITLE_SEARCH_LENGTH } from '../models/productAdministrationLimits.ts';

interface ProductTitleSearchProps {
  storeId: string;
}

export function ProductTitleSearch({
  storeId,
}: ProductTitleSearchProps): React.JSX.Element {
  const searchStoreProducts: (
    titleLike: string,
  ) => Promise<HttpApiResult<Product[]>> = useMemo(
    () => searchProductsByTitle.bind(null, storeId),
    [storeId],
  );

  return (
    <LiveSearchField
      describeFailure={describeProductAdministrationFailure}
      describeNoMatch={(text: string): string =>
        `No product of this store has a title containing “${text}”.`
      }
      hint="Type at least 3 characters of the title to see the first 5 matches."
      label="Product title"
      listLabel="Matching products"
      maxLength={MAXIMUM_PRODUCT_TITLE_SEARCH_LENGTH}
      readItemKey={(product: Product): string => product.id}
      renderItem={(product: Product): React.JSX.Element => (
        <Link
          className="flex items-center gap-3 rounded-lg px-2 py-3 hover:bg-purple-50"
          href={buildProductHref(storeId, product.id)}
        >
          <Shirt aria-hidden className="size-5 shrink-0 text-pepper-600" />
          <span className="font-medium break-all">{product.title}</span>
        </Link>
      )}
      search={searchStoreProducts}
    />
  );
}
