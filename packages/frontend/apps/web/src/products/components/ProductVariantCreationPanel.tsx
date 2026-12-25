import {
  type Currency,
  type Product,
  type ProductOption,
  type ProductVariantPage,
} from '@pimiento/backend-http';

import { Alert } from '../../common/components/Alert.tsx';
import { ProductVariantForm } from './ProductVariantForm.tsx';

interface ProductVariantCreationPanelProps {
  currencies: readonly Currency[];
  product: Product;
  productOptions: readonly ProductOption[];
  variantPage: ProductVariantPage;
}

export function ProductVariantCreationPanel({
  currencies,
  product,
  productOptions,
  variantPage,
}: ProductVariantCreationPanelProps): React.JSX.Element {
  const hasOnlyPossibleVariant: boolean =
    product.options.length === 0 && variantPage.items.length > 0;

  if (hasOnlyPossibleVariant) {
    return (
      <Alert tone="info">
        <p>
          A product without options has only one variant. Add an option to the
          product to create more.
        </p>
      </Alert>
    );
  }

  return (
    <ProductVariantForm
      currencies={currencies}
      product={product}
      productOptions={productOptions}
    />
  );
}
