import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('next/navigation'), () => ({
  notFound: vitest.fn<() => never>(() => {
    throw new Error('not found');
  }),
}));
vitest.mock(
  import('../../../../../../carts/components/PendingCartItemNotice.tsx'),
  () => ({ PendingCartItemNotice: vitest.fn<() => React.JSX.Element>() }),
);
vitest.mock(
  import('../../../../../../carts/server/reviewPendingCartItem.ts'),
  () => ({ reviewPendingCartItem: vitest.fn() }),
);
vitest.mock(
  import('../../../../../../countries/server/countryCookie.ts'),
  () => ({ readCountryCookie: vitest.fn() }),
);
vitest.mock(
  import('../../../../../../productDetails/components/ProductDetailsOverview.tsx'),
  () => ({ ProductDetailsOverview: vitest.fn<() => React.JSX.Element>() }),
);
vitest.mock(
  import('../../../../../../productDetails/server/getProductDetails.ts'),
  () => ({ getProductDetails: vitest.fn() }),
);
vitest.mock(
  import('../../../../../../productDetails/server/publishedProductHttpApi.ts'),
  () => ({ findPublishedProduct: vitest.fn() }),
);

import { type PublishedProduct } from '@pimiento/backend-http';
import { cleanup, render, screen } from '@testing-library/react';

import { PendingCartItemNotice } from '../../../../../../carts/components/PendingCartItemNotice.tsx';
import { CartFixtures } from '../../../../../../carts/fixtures/CartFixtures.ts';
import { type PendingCartItemReview } from '../../../../../../carts/models/PendingCartItemReview.ts';
import { reviewPendingCartItem } from '../../../../../../carts/server/reviewPendingCartItem.ts';
import { readCountryCookie } from '../../../../../../countries/server/countryCookie.ts';
import { HttpApiResultFixtures } from '../../../../../../http/fixtures/HttpApiResultFixtures.ts';
import {
  type HttpApiFailureCode,
  type HttpApiResult,
} from '../../../../../../http/models/HttpApiResult.ts';
import { ProductDetailsOverview } from '../../../../../../productDetails/components/ProductDetailsOverview.tsx';
import { PublishedProductFixtures } from '../../../../../../productDetails/fixtures/PublishedProductFixtures.ts';
import { getProductDetails } from '../../../../../../productDetails/server/getProductDetails.ts';
import { findPublishedProduct } from '../../../../../../productDetails/server/publishedProductHttpApi.ts';
import ProductPage, { generateMetadata } from './page.tsx';

const PROPS_FIXTURE: Parameters<typeof ProductPage>[0] = {
  params: Promise.resolve({
    productId: PublishedProductFixtures.any.id,
    storeId: PublishedProductFixtures.any.store.id,
  }),
  searchParams: Promise.resolve({}),
};

const REVIEW_FIXTURE: PendingCartItemReview = {
  item: CartFixtures.anyPendingItem,
  question: undefined,
};

describe(generateMetadata, () => {
  describe.each<[string, HttpApiResult<PublishedProduct>, string]>([
    [
      'a product',
      { isSuccess: true, value: PublishedProductFixtures.any },
      'Linen shirt',
    ],
    ['a failure', HttpApiResultFixtures.anyFailure, 'Product'],
  ])(
    'when called, and findPublishedProduct() resolves %s',
    (
      _: string,
      resultFixture: HttpApiResult<PublishedProduct>,
      expectedTitle: string,
    ) => {
      let result: unknown;

      beforeAll(async () => {
        (
          findPublishedProduct as Mock<typeof findPublishedProduct>
        ).mockResolvedValueOnce(resultFixture);

        result = await generateMetadata(PROPS_FIXTURE);
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should return the title', () => {
        expect(result).toStrictEqual({ title: expectedTitle });
      });
    },
  );
});

describe(ProductPage, () => {
  describe('when called, and getProductDetails() resolves the details', () => {
    let result: unknown;

    beforeAll(async () => {
      (
        getProductDetails as Mock<typeof getProductDetails>
      ).mockResolvedValueOnce({
        isSuccess: true,
        value: PublishedProductFixtures.anyDetails,
      });
      (
        readCountryCookie as Mock<typeof readCountryCookie>
      ).mockResolvedValueOnce('PT');
      (
        reviewPendingCartItem as Mock<typeof reviewPendingCartItem>
      ).mockResolvedValueOnce(REVIEW_FIXTURE);

      result = await ProductPage({
        ...PROPS_FIXTURE,
        searchParams: Promise.resolve({
          addition: 'product-variant-not-found',
          variant: CartFixtures.anyPendingItem.productVariantId,
        }),
      });
    });

    afterAll(() => {
      vitest.clearAllMocks();
    });

    it('should read the product of the address', () => {
      expect(getProductDetails).toHaveBeenCalledExactlyOnceWith(
        PublishedProductFixtures.any.store.id,
        PublishedProductFixtures.any.id,
      );
    });

    it('should look for an item of the product that waits', () => {
      expect(reviewPendingCartItem).toHaveBeenCalledExactlyOnceWith(
        PublishedProductFixtures.any.store.id,
        PublishedProductFixtures.any.id,
      );
    });

    it('should render them with the country of the shopper and the item that waits', () => {
      expect(result).toStrictEqual(
        <>
          <PendingCartItemNotice
            chosenVariantId={CartFixtures.anyPendingItem.productVariantId}
            failureCodes={['product-variant-not-found']}
            review={REVIEW_FIXTURE}
            variants={PublishedProductFixtures.anyVariants}
          />
          <ProductDetailsOverview
            chosenCountryCode="PT"
            details={PublishedProductFixtures.anyDetails}
          />
        </>,
      );
    });
  });

  describe.each<[HttpApiFailureCode]>([
    ['invalid-request'],
    ['product-not-found'],
    ['store-not-found'],
  ])(
    'when called, and getProductDetails() resolves a %s failure',
    (codeFixture: HttpApiFailureCode) => {
      let thrown: unknown;

      beforeAll(async () => {
        (
          getProductDetails as Mock<typeof getProductDetails>
        ).mockResolvedValueOnce({ code: codeFixture, isSuccess: false });

        try {
          await ProductPage(PROPS_FIXTURE);
        } catch (error: unknown) {
          thrown = error;
        }
      });

      afterAll(() => {
        vitest.clearAllMocks();
      });

      it('should answer not found', () => {
        expect(thrown).toStrictEqual(new Error('not found'));
      });
    },
  );

  describe('when called, and getProductDetails() resolves another failure', () => {
    beforeAll(async () => {
      (
        getProductDetails as Mock<typeof getProductDetails>
      ).mockResolvedValueOnce(HttpApiResultFixtures.anyFailure);

      render(
        await ProductPage({
          ...PROPS_FIXTURE,
          searchParams: Promise.resolve({
            addition: 'addition-in-doubt',
            variant: ['several', 'values'],
          }),
        }),
      );
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should still say what became of an item that waited', () => {
      expect((PendingCartItemNotice as Mock).mock.calls[0]?.[0]).toStrictEqual({
        chosenVariantId: undefined,
        failureCodes: ['addition-in-doubt'],
        review: undefined,
        variants: [],
      });
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Something went wrong on our side. Please try again in a moment.',
      );
    });
  });
});
