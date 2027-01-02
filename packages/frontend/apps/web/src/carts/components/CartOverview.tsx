import Link from 'next/link';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { PageNavigation } from '../../common/components/PageNavigation.tsx';
import { SEARCH_PATH } from '../../productSearch/data/searchPath.ts';
import { CART_PATH } from '../data/cartPath.ts';
import { type OpenCart } from '../models/OpenCart.ts';
import { type OpenCartPage } from '../models/OpenCartPage.ts';
import { CartSection } from './CartSection.tsx';

interface CartOverviewProps {
  openCartPage: OpenCartPage;
}

export function CartOverview({
  openCartPage: { carts, hasNextPage, page },
}: CartOverviewProps): React.JSX.Element {
  return (
    <div className="space-y-6">
      {carts.length === 0 && !hasNextPage ? (
        <div className="flex flex-col items-start gap-4 rounded-3xl bg-white p-6 ring-1 ring-stone-200">
          <p>There is nothing in your cart.</p>
          <Link className={buildButtonClassName('primary')} href={SEARCH_PATH}>
            Search products
          </Link>
        </div>
      ) : (
        carts.map((openCart: OpenCart): React.JSX.Element => (
          <CartSection key={openCart.cart.id} openCart={openCart} />
        ))
      )}
      <PageNavigation
        hasNextPage={hasNextPage}
        label="Pages of carts"
        page={page}
        path={CART_PATH}
      />
    </div>
  );
}
