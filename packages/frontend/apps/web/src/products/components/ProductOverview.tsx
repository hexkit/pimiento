import { Breadcrumbs } from '../../common/components/Breadcrumbs.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { type ProductAdministration } from '../models/ProductAdministration.ts';
import { ProductAttributesForm } from './ProductAttributesForm.tsx';
import { ProductDetailsForm } from './ProductDetailsForm.tsx';
import { ProductImagesForm } from './ProductImagesForm.tsx';
import { ProductOptionsForm } from './ProductOptionsForm.tsx';
import { ProductOrganizationForm } from './ProductOrganizationForm.tsx';
import { ProductPanel } from './ProductPanel.tsx';
import { ProductVariantCreationPanel } from './ProductVariantCreationPanel.tsx';
import { ProductVariantList } from './ProductVariantList.tsx';

interface ProductOverviewProps {
  administration: ProductAdministration;
}

export function ProductOverview({
  administration,
}: ProductOverviewProps): React.JSX.Element {
  const {
    categories,
    currencies,
    product,
    productOptions,
    sharedOptions,
    shippingProfiles,
    tags,
    types,
    variantPage,
  }: ProductAdministration = administration;

  return (
    <div className="space-y-6">
      <Breadcrumbs
        breadcrumbs={[
          {
            href: buildStoreSectionHref(product.storeId, 'products'),
            label: 'Products',
          },
          { href: undefined, label: product.title },
        ]}
      />
      <div className="grid gap-6 lg:grid-cols-2">
        <ProductPanel heading="Details">
          <ProductDetailsForm product={product} />
        </ProductPanel>
        <ProductPanel heading="Organization">
          <ProductOrganizationForm
            categories={categories}
            product={product}
            shippingProfiles={shippingProfiles}
            tags={tags}
            types={types}
          />
        </ProductPanel>
        <ProductPanel heading="Images">
          <ProductImagesForm product={product} />
        </ProductPanel>
        <ProductPanel heading="Attributes">
          <ProductAttributesForm product={product} />
        </ProductPanel>
      </div>
      <ProductPanel
        description="What a shopper chooses, such as a color or a size. Each variant has one value of each option. An option only for this product is deleted when you remove it."
        heading="Options"
      >
        <ProductOptionsForm
          product={product}
          productOptions={productOptions}
          sharedOptions={sharedOptions}
        />
      </ProductPanel>
      <div className="grid gap-6 lg:grid-cols-3">
        <ProductPanel
          description="Each variant is something a shopper can buy, sorted by rank and title."
          heading="Variants"
          isWide
        >
          <ProductVariantList
            currencies={currencies}
            product={product}
            productOptions={productOptions}
            variantPage={variantPage}
          />
        </ProductPanel>
        <ProductPanel heading="New variant">
          <ProductVariantCreationPanel
            currencies={currencies}
            product={product}
            productOptions={productOptions}
            variantPage={variantPage}
          />
        </ProductPanel>
      </div>
    </div>
  );
}
