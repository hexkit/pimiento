import { type PublishedProduct } from '@pimiento/backend-http';
import { type Metadata } from 'next';
import { notFound } from 'next/navigation';

import { Alert } from '../../../../../../common/components/Alert.tsx';
import { readCountryCookie } from '../../../../../../countries/server/countryCookie.ts';
import { describeHttpApiFailure } from '../../../../../../http/calculations/describeHttpApiFailure.ts';
import {
  type HttpApiFailureCode,
  type HttpApiResult,
} from '../../../../../../http/models/HttpApiResult.ts';
import { ProductDetailsOverview } from '../../../../../../productDetails/components/ProductDetailsOverview.tsx';
import { type ProductDetails } from '../../../../../../productDetails/models/ProductDetails.ts';
import { getProductDetails } from '../../../../../../productDetails/server/getProductDetails.ts';
import { findPublishedProduct } from '../../../../../../productDetails/server/publishedProductHttpApi.ts';

type ProductPageProps = PageProps<'/stores/[storeId]/products/[productId]'>;

const CODES_OF_AN_ADDRESS_WITHOUT_A_PRODUCT: readonly HttpApiFailureCode[] = [
  'invalid-request',
  'product-not-found',
  'store-not-found',
];

export async function generateMetadata({
  params,
}: ProductPageProps): Promise<Metadata> {
  const { productId, storeId } = await params;
  const result: HttpApiResult<PublishedProduct> = await findPublishedProduct(
    storeId,
    productId,
  );

  return { title: result.isSuccess ? result.value.title : 'Product' };
}

export default async function ProductPage({
  params,
}: ProductPageProps): Promise<React.JSX.Element> {
  const { productId, storeId } = await params;
  const [result, chosenCountryCode]: [
    HttpApiResult<ProductDetails>,
    string | undefined,
  ] = await Promise.all([
    getProductDetails(storeId, productId),
    readCountryCookie(),
  ]);

  if (result.isSuccess) {
    return (
      <ProductDetailsOverview
        chosenCountryCode={chosenCountryCode}
        details={result.value}
      />
    );
  }

  if (CODES_OF_AN_ADDRESS_WITHOUT_A_PRODUCT.includes(result.code)) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-xl px-6 py-20">
      <Alert tone="error">
        <p>{describeHttpApiFailure(result.code)}</p>
      </Alert>
    </div>
  );
}
