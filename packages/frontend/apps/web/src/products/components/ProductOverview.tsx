import { Breadcrumbs } from '../../common/components/Breadcrumbs.tsx';
import { Panel } from '../../common/components/Panel.tsx';
import { buildStoreSectionHref } from '../../stores/calculations/buildStoreSectionHref.ts';
import { buildProductPageQuery } from '../calculations/buildProductPageQuery.ts';
import { type ProductAdministration } from '../models/ProductAdministration.ts';
import { ProductAttributesForm } from './ProductAttributesForm.tsx';
import { ProductDetailsForm } from './ProductDetailsForm.tsx';
import { ProductImagesForm } from './ProductImagesForm.tsx';
import { ProductOptionsForm } from './ProductOptionsForm.tsx';
import { ProductOrganizationForm } from './ProductOrganizationForm.tsx';
import { ProductRelationList } from './ProductRelationList.tsx';
import { ProductTaxClass } from './ProductTaxClass.tsx';
import { ProductVariantCreationPanel } from './ProductVariantCreationPanel.tsx';
import { ProductVariantList } from './ProductVariantList.tsx';

interface ProductOverviewProps {
  administration: ProductAdministration;
}

export function ProductOverview({
  administration,
}: ProductOverviewProps): React.JSX.Element {
  const {
    categoryPage,
    currencies,
    product,
    productOptions,
    sharedOptions,
    shippingProfiles,
    tagPage,
    taxClass,
    taxClassCategory,
    types,
    variantPage,
  }: ProductAdministration = administration;
  const pageQuery: Record<string, string> = buildProductPageQuery({
    categoryPage: categoryPage.page,
    tagPage: tagPage.page,
    variantPage: variantPage.page,
  });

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
        <Panel heading="Details">
          <ProductDetailsForm product={product} />
        </Panel>
        <Panel heading="Organization">
          <ProductOrganizationForm
            product={product}
            shippingProfiles={shippingProfiles}
            types={types}
          />
        </Panel>
        <Panel
          description="The product is also in every category above these."
          heading="Categories"
        >
          <ProductRelationList
            kind="category"
            pageQuery={pageQuery}
            product={product}
            relationPage={categoryPage}
          />
          <ProductTaxClass category={taxClassCategory} taxClass={taxClass} />
        </Panel>
        <Panel heading="Tags">
          <ProductRelationList
            kind="tag"
            pageQuery={pageQuery}
            product={product}
            relationPage={tagPage}
          />
        </Panel>
        <Panel heading="Images">
          <ProductImagesForm product={product} />
        </Panel>
        <Panel heading="Attributes">
          <ProductAttributesForm product={product} />
        </Panel>
      </div>
      <Panel
        description="What a shopper chooses, such as a color or a size. Each variant has one value of each option. An option only for this product is deleted when you remove it."
        heading="Options"
      >
        <ProductOptionsForm
          product={product}
          productOptions={productOptions}
          sharedOptions={sharedOptions}
        />
      </Panel>
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel
          description="Each variant is something a shopper can buy, sorted by rank and title."
          heading="Variants"
          isWide
        >
          <ProductVariantList
            currencies={currencies}
            pageQuery={pageQuery}
            product={product}
            productOptions={productOptions}
            variantPage={variantPage}
          />
        </Panel>
        <Panel heading="New variant">
          <ProductVariantCreationPanel
            currencies={currencies}
            product={product}
            productOptions={productOptions}
            variantPage={variantPage}
          />
        </Panel>
      </div>
    </div>
  );
}
