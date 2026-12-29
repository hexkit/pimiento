import {
  afterAll,
  beforeAll,
  describe,
  expect,
  it,
  type Mock,
  vitest,
} from 'vitest';

vitest.mock(import('./ProductAttributesForm.tsx'), () => ({
  ProductAttributesForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductDetailsForm.tsx'), () => ({
  ProductDetailsForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductImagesForm.tsx'), () => ({
  ProductImagesForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductOptionsForm.tsx'), () => ({
  ProductOptionsForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductOrganizationForm.tsx'), () => ({
  ProductOrganizationForm: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductVariantCreationPanel.tsx'), () => ({
  ProductVariantCreationPanel: vitest.fn((): React.JSX.Element => <div />),
}));
vitest.mock(import('./ProductVariantList.tsx'), () => ({
  ProductVariantList: vitest.fn((): React.JSX.Element => <div />),
}));

import { cleanup, render, screen } from '@testing-library/react';

import { ProductAdministrationFixtures } from '../fixtures/ProductAdministrationFixtures.ts';
import { type ProductAdministration } from '../models/ProductAdministration.ts';
import { ProductAttributesForm } from './ProductAttributesForm.tsx';
import { ProductDetailsForm } from './ProductDetailsForm.tsx';
import { ProductImagesForm } from './ProductImagesForm.tsx';
import { ProductOptionsForm } from './ProductOptionsForm.tsx';
import { ProductOrganizationForm } from './ProductOrganizationForm.tsx';
import { ProductOverview } from './ProductOverview.tsx';
import { ProductVariantCreationPanel } from './ProductVariantCreationPanel.tsx';
import { ProductVariantList } from './ProductVariantList.tsx';

const ADMINISTRATION_FIXTURE: ProductAdministration =
  ProductAdministrationFixtures.any;

describe(ProductOverview, () => {
  describe('when called', () => {
    beforeAll(() => {
      render(<ProductOverview administration={ADMINISTRATION_FIXTURE} />);
    });

    afterAll(() => {
      cleanup();
      vitest.clearAllMocks();
    });

    it('should link back to the products of the store', () => {
      expect(
        screen.getByRole('link', { name: 'Products' }).getAttribute('href'),
      ).toBe(
        `/admin/stores/${ADMINISTRATION_FIXTURE.product.storeId}/products`,
      );
      expect(
        screen.getByText(ADMINISTRATION_FIXTURE.product.title),
      ).toBeDefined();
    });

    it('should render a section for each part of the product', () => {
      expect(
        screen
          .getAllByRole('region')
          .map(
            (region: HTMLElement): string | null | undefined =>
              region.querySelector('h2')?.textContent,
          ),
      ).toStrictEqual([
        'Details',
        'Organization',
        'Images',
        'Attributes',
        'Options',
        'Variants',
        'New variant',
      ]);
    });

    it.each<[string, unknown, object]>([
      [
        'ProductAttributesForm',
        ProductAttributesForm,
        { product: ADMINISTRATION_FIXTURE.product },
      ],
      [
        'ProductDetailsForm',
        ProductDetailsForm,
        { product: ADMINISTRATION_FIXTURE.product },
      ],
      [
        'ProductImagesForm',
        ProductImagesForm,
        { product: ADMINISTRATION_FIXTURE.product },
      ],
      [
        'ProductOptionsForm',
        ProductOptionsForm,
        {
          product: ADMINISTRATION_FIXTURE.product,
          productOptions: ADMINISTRATION_FIXTURE.productOptions,
          sharedOptions: ADMINISTRATION_FIXTURE.sharedOptions,
        },
      ],
      [
        'ProductOrganizationForm',
        ProductOrganizationForm,
        {
          categories: ADMINISTRATION_FIXTURE.categories,
          product: ADMINISTRATION_FIXTURE.product,
          shippingProfiles: ADMINISTRATION_FIXTURE.shippingProfiles,
          tags: ADMINISTRATION_FIXTURE.tags,
          taxClass: ADMINISTRATION_FIXTURE.taxClass,
          types: ADMINISTRATION_FIXTURE.types,
        },
      ],
      [
        'ProductVariantCreationPanel',
        ProductVariantCreationPanel,
        {
          currencies: ADMINISTRATION_FIXTURE.currencies,
          product: ADMINISTRATION_FIXTURE.product,
          productOptions: ADMINISTRATION_FIXTURE.productOptions,
          variantPage: ADMINISTRATION_FIXTURE.variantPage,
        },
      ],
      [
        'ProductVariantList',
        ProductVariantList,
        {
          currencies: ADMINISTRATION_FIXTURE.currencies,
          product: ADMINISTRATION_FIXTURE.product,
          productOptions: ADMINISTRATION_FIXTURE.productOptions,
          variantPage: ADMINISTRATION_FIXTURE.variantPage,
        },
      ],
    ])(
      'should pass %s what it needs',
      (_: string, componentMock: unknown, expectedProps: object) => {
        expect((componentMock as Mock).mock.calls[0]?.[0]).toStrictEqual(
          expectedProps,
        );
      },
    );
  });
});
