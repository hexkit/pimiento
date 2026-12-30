import { type Product } from '@pimiento/backend-http';

import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { removeProductRelation } from '../actions/removeProductRelation.ts';
import { buildProductHref } from '../calculations/buildProductHref.ts';
import { productRelationNouns } from '../data/productRelationNouns.ts';
import {
  type ProductRelation,
  type ProductRelationKind,
  type ProductRelationPage,
} from '../models/ProductRelation.ts';
import { ProductRelationButton } from './ProductRelationButton.tsx';
import { ProductRelationPicker } from './ProductRelationPicker.tsx';

interface ProductRelationListProps {
  kind: ProductRelationKind;
  pageQuery: Readonly<Record<string, string>>;
  product: Product;
  relationPage: ProductRelationPage;
}

const FIRST_PAGE: number = 1;

export function ProductRelationList({
  kind,
  pageQuery,
  product,
  relationPage: { items, page, pageSize },
}: ProductRelationListProps): React.JSX.Element {
  const { plural, singular }: { plural: string; singular: string } =
    productRelationNouns[kind];

  return (
    <div className="space-y-4">
      {items.length === 0 ? (
        <p className="text-sm text-stone-600">
          {page > FIRST_PAGE
            ? `There are no more ${plural}.`
            : `This product has no ${plural} yet.`}
        </p>
      ) : (
        <ul className="divide-y divide-stone-200">
          {items.map((relation: ProductRelation): React.JSX.Element => (
            <li
              className="flex flex-wrap items-center justify-between gap-3 py-2"
              key={relation.id}
            >
              <span className="min-w-0 flex-1 font-medium wrap-anywhere">
                {relation.label}
              </span>
              <ProductRelationButton
                action={removeProductRelation}
                kind={kind}
                label="Remove"
                productId={product.id}
                relation={relation}
                storeId={product.storeId}
              />
            </li>
          ))}
        </ul>
      )}
      <PageNavigation
        hasNextPage={items.length === pageSize}
        label={`Product ${singular} pages`}
        page={page}
        pageParameter={`${kind}Page`}
        path={buildProductHref(product.storeId, product.id)}
        query={pageQuery}
      />
      <ProductRelationPicker
        kind={kind}
        productId={product.id}
        relatedIds={kind === 'category' ? product.categoryIds : product.tagIds}
        storeId={product.storeId}
      />
    </div>
  );
}
