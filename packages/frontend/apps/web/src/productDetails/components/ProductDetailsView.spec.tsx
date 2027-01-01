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
  useSearchParams: vitest.fn(),
}));

import {
  type PublishedProduct,
  type PublishedProductVariant,
} from '@pimiento/backend-http';
import {
  cleanup,
  render,
  type RenderResult,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { type ReadonlyURLSearchParams, useSearchParams } from 'next/navigation';

import { PublishedProductFixtures } from '../fixtures/PublishedProductFixtures.ts';
import { type DeliveryCountry } from '../models/DeliveryCountry.ts';
import { ProductDetailsView } from './ProductDetailsView.tsx';

const PORTUGAL_FIXTURE: DeliveryCountry = {
  currencyCode: 'eur',
  name: 'Portugal',
};
const PRODUCT_PATH: string = `/stores/${PublishedProductFixtures.any.store.id}/products/${PublishedProductFixtures.any.id}`;

interface ViewFixture {
  deliveryCountry?: DeliveryCountry | undefined;
  product?: PublishedProduct;
  search?: string;
  variants?: PublishedProductVariant[];
}

function buildView({
  deliveryCountry,
  product = PublishedProductFixtures.any,
  variants = PublishedProductFixtures.anyVariants,
}: ViewFixture): React.JSX.Element {
  return (
    <ProductDetailsView
      deliveryCountry={deliveryCountry}
      product={product}
      variants={variants}
    >
      <p>Country choice</p>
    </ProductDetailsView>
  );
}

function renderView(fixture: ViewFixture): RenderResult {
  (useSearchParams as Mock<typeof useSearchParams>).mockReturnValue(
    new URLSearchParams(fixture.search ?? '') as ReadonlyURLSearchParams,
  );

  return render(buildView(fixture));
}

function readAddress(): string {
  return `${window.location.pathname}${window.location.search}`;
}

function readShownImageUrl(): string | null {
  return screen.getByRole('img', { name: 'Linen shirt' }).getAttribute('src');
}

describe(ProductDetailsView, () => {
  afterAll(() => {
    window.history.replaceState(null, '', '/');
  });

  describe('having several variants and a country', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderView({ deliveryCountry: PORTUGAL_FIXTURE });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should render the product', () => {
        expect(
          screen.getByRole('heading', { level: 1, name: 'Linen shirt' }),
        ).toBeDefined();
        expect(screen.getByText('For the summer')).toBeDefined();
        expect(screen.getByText('A light shirt')).toBeDefined();
        expect(screen.getByText('Country choice')).toBeDefined();
      });

      it('should link the name of the store to its products', () => {
        expect(
          screen
            .getByRole('link', {
              name: PublishedProductFixtures.any.store.name,
            })
            .getAttribute('href'),
        ).toBe(`/search?store=${PublishedProductFixtures.any.store.id}`);
      });

      it('should show the lowest price', () => {
        expect(screen.getByText('€15.00').textContent).toBe('From €15.00');
      });

      it('should choose no value', () => {
        expect(screen.queryAllByRole('radio', { checked: true })).toHaveLength(
          0,
        );
      });
    });

    describe('when a value of each option is clicked, and a variant has them', () => {
      beforeAll(async () => {
        renderView({ deliveryCountry: PORTUGAL_FIXTURE });

        await userEvent.click(screen.getByRole('radio', { name: 'Blue' }));
        await userEvent.click(screen.getByRole('radio', { name: 'M' }));
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the title, the image and the price of the variant', () => {
        expect(screen.getByText('Linen shirt M Blue')).toBeDefined();
        expect(screen.getByText('€19.99').textContent).toBe('€19.99');
        expect(readShownImageUrl()).toBe('https://cdn.example.com/back.png');
      });

      it('should name the variant in the address', () => {
        expect(readAddress()).toBe(
          `${PRODUCT_PATH}?variant=${PublishedProductFixtures.blueMediumVariant.id}`,
        );
      });
    });

    describe('when called with a variant in the address, and a value that it does not have with the others is clicked', () => {
      beforeAll(async () => {
        renderView({
          deliveryCountry: PORTUGAL_FIXTURE,
          search: `variant=${PublishedProductFixtures.redMediumVariant.id}`,
        });

        await userEvent.click(
          screen.getByRole('radio', { name: 'L (unavailable)' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show no variant and keep both values', () => {
        expect(screen.queryByText('Linen shirt M Red')).toBeNull();
        expect(screen.getAllByRole('radio', { checked: true })).toHaveLength(2);
        expect(screen.getByText('€15.00').textContent).toBe('From €15.00');
      });

      it('should remove the variant from the address', () => {
        expect(readAddress()).toBe(PRODUCT_PATH);
      });
    });

    describe('when rendered again with another title and price of the chosen variant', () => {
      beforeAll(() => {
        const fixture: ViewFixture = {
          deliveryCountry: PORTUGAL_FIXTURE,
          search: `variant=${PublishedProductFixtures.redMediumVariant.id}`,
        };

        renderView(fixture).rerender(
          buildView({
            ...fixture,
            variants: [
              {
                ...PublishedProductFixtures.redMediumVariant,
                prices: [{ currencyCode: 'eur', decimals: 2, value: 2999 }],
                title: 'Linen shirt M Crimson',
              },
              PublishedProductFixtures.blueMediumVariant,
            ],
          }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the new title and price', () => {
        expect(screen.getByText('Linen shirt M Crimson')).toBeDefined();
        expect(screen.getByText('€29.99').textContent).toBe('€29.99');
      });
    });

    describe('when rendered again without the chosen variant', () => {
      beforeAll(() => {
        const fixture: ViewFixture = {
          deliveryCountry: PORTUGAL_FIXTURE,
          search: `variant=${PublishedProductFixtures.redMediumVariant.id}`,
        };

        renderView(fixture).rerender(
          buildView({
            ...fixture,
            variants: [
              PublishedProductFixtures.blueMediumVariant,
              PublishedProductFixtures.blueLargeVariant,
            ],
          }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show no variant and the lowest price of the others', () => {
        expect(screen.queryByText('Linen shirt M Red')).toBeNull();
        expect(screen.getByText('€15.00').textContent).toBe('From €15.00');
      });
    });

    describe('when rendered again with only a variant that is not the chosen one', () => {
      beforeAll(() => {
        const fixture: ViewFixture = {
          deliveryCountry: PORTUGAL_FIXTURE,
          search: `variant=${PublishedProductFixtures.redMediumVariant.id}`,
        };

        renderView(fixture).rerender(
          buildView({
            ...fixture,
            variants: [PublishedProductFixtures.blueLargeVariant],
          }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the only variant', () => {
        expect(screen.getByText('Linen shirt L Blue')).toBeDefined();
        expect(screen.getByText('€15.00').textContent).toBe('€15.00');
      });
    });
  });

  describe.each<[string, string, string[]]>([
    [
      'the variant of the address',
      PublishedProductFixtures.redMediumVariant.id,
      ['M', 'Red'],
    ],
    ['an unknown variant in the address', 'unknown', []],
  ])(
    'having %s',
    (_: string, variantIdFixture: string, expectedValues: string[]) => {
      describe('when called', () => {
        beforeAll(() => {
          renderView({ search: `variant=${variantIdFixture}` });
        });

        afterAll(() => {
          cleanup();
          vitest.clearAllMocks();
        });

        it('should choose its values', () => {
          expect(
            screen
              .queryAllByRole('radio', { checked: true })
              .map(
                (radio: HTMLElement): string | undefined =>
                  radio.closest('label')?.textContent,
              ),
          ).toStrictEqual(expectedValues);
        });
      });
    },
  );

  describe('having no country', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderView({});
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show no price', () => {
        expect(screen.queryByText(/€|US\$|Not sold/)).toBeNull();
      });
    });
  });

  describe('having one variant', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderView({
          deliveryCountry: PORTUGAL_FIXTURE,
          variants: [PublishedProductFixtures.redMediumVariant],
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show it without a choice', () => {
        expect(screen.getByText('€19.99').textContent).toBe('€19.99');
        expect(screen.queryByRole('radio')).toBeNull();
      });
    });

    describe('when rendered again with another variant beside it', () => {
      beforeAll(() => {
        const fixture: ViewFixture = {
          deliveryCountry: PORTUGAL_FIXTURE,
          variants: [PublishedProductFixtures.redMediumVariant],
        };

        renderView(fixture).rerender(
          buildView({
            ...fixture,
            variants: PublishedProductFixtures.anyVariants,
          }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should keep it chosen', () => {
        expect(screen.getByText('Linen shirt M Red')).toBeDefined();
        expect(screen.getByText('€19.99').textContent).toBe('€19.99');
      });
    });
  });

  describe('having variants that the options cannot tell apart', () => {
    describe('when a title is clicked', () => {
      beforeAll(async () => {
        renderView({
          deliveryCountry: PORTUGAL_FIXTURE,
          product: { ...PublishedProductFixtures.any, options: [] },
        });

        await userEvent.click(
          screen.getByRole('radio', { name: 'Linen shirt L Blue' }),
        );
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should show the variant and name it in the address', () => {
        expect(screen.getByText('€15.00').textContent).toBe('€15.00');
        expect(readAddress()).toBe(
          `${PRODUCT_PATH}?variant=${PublishedProductFixtures.blueLargeVariant.id}`,
        );
      });
    });
  });

  describe('having a product with required fields only and no variants', () => {
    describe('when called', () => {
      beforeAll(() => {
        renderView({
          deliveryCountry: PORTUGAL_FIXTURE,
          product: PublishedProductFixtures.withRequiredFieldsOnly,
          variants: [],
        });
      });

      afterAll(() => {
        cleanup();
        vitest.clearAllMocks();
      });

      it('should say that it is not on sale and that it cannot be ordered', () => {
        expect(
          screen
            .getAllByRole('status')
            .map((status: HTMLElement): string => status.textContent),
        ).toStrictEqual([
          'This product is not on sale yet.',
          'This product cannot be ordered, because it cannot be sent yet.',
        ]);
      });
    });
  });
});
