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

      result = await ProductPage(PROPS_FIXTURE);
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

    it('should render them with the country of the shopper', () => {
      expect(result).toStrictEqual(
        <ProductDetailsOverview
          chosenCountryCode="PT"
          details={PublishedProductFixtures.anyDetails}
        />,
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

      render(await ProductPage(PROPS_FIXTURE));
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should render the failure', () => {
      expect(screen.getByRole('alert').textContent).toBe(
        'Something went wrong on our side. Please try again in a moment.',
      );
    });
  });
});
