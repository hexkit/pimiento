import { type Metadata } from 'next';
import Link from 'next/link';

import { buildCartHref } from '../../../carts/calculations/buildCartHref.ts';
import { describeLostCartItem } from '../../../carts/calculations/describeLostCartItem.ts';
import { readCartAdditionFailureCodes } from '../../../carts/calculations/readCartAdditionFailureCodes.ts';
import { CartOverview } from '../../../carts/components/CartOverview.tsx';
import { WaitingCartItemsNotice } from '../../../carts/components/WaitingCartItemsNotice.tsx';
import { type CartAdditionFailureCode } from '../../../carts/models/CartAdditionFailureCode.ts';
import { type OpenCartPage } from '../../../carts/models/OpenCartPage.ts';
import { getOpenCarts } from '../../../carts/server/getOpenCarts.ts';
import { readPendingCartItemsCookie } from '../../../carts/server/pendingCartItemsCookie.ts';
import { buildButtonClassName } from '../../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../../common/components/Alert.tsx';
import { describeHttpApiFailure } from '../../../http/calculations/describeHttpApiFailure.ts';
import { type HttpApiResult } from '../../../http/models/HttpApiResult.ts';
import { readPageNumber } from '../../../stores/calculations/readPageNumber.ts';

export const metadata: Metadata = {
  title: 'My cart',
};

export default async function CartPage({
  searchParams,
}: PageProps<'/cart'>): Promise<React.JSX.Element> {
  const { addition, page } = await searchParams;
  const failureCodes: CartAdditionFailureCode[] =
    readCartAdditionFailureCodes(addition);
  const pageNumber: number = readPageNumber(page);
  const cartHref: string = buildCartHref(failureCodes, pageNumber);
  const result: HttpApiResult<OpenCartPage> = await getOpenCarts(
    pageNumber,
    cartHref,
  );

  return (
    <div className="mx-auto max-w-4xl space-y-8 px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-extrabold tracking-tight">
        My cart
      </h1>
      {failureCodes.map((code: CartAdditionFailureCode): React.JSX.Element => (
        <Alert key={code} tone="error">
          <p>{describeLostCartItem(code)}</p>
        </Alert>
      ))}
      <WaitingCartItemsNotice items={await readPendingCartItemsCookie()} />
      {result.isSuccess ? (
        <CartOverview openCartPage={result.value} />
      ) : (
        <>
          <Alert tone="error">
            <p>{`We cannot show your cart. ${describeHttpApiFailure(result.code)}`}</p>
          </Alert>
          <Link className={buildButtonClassName('primary')} href={cartHref}>
            Try again
          </Link>
        </>
      )}
    </div>
  );
}
