import { type Product, type ProductImage } from '@pimiento/backend-http';

import { TextListField } from '../../common/components/TextListField.tsx';
import { type ListFieldItem } from '../../common/models/ListFieldItem.ts';
import { updateProductImages } from '../actions/updateProductImages.ts';
import {
  MAXIMUM_IMAGES_PER_PRODUCT,
  MAXIMUM_URL_LENGTH,
} from '../models/productAdministrationLimits.ts';
import { ProductForm } from './ProductForm.tsx';

interface ProductImagesFormProps {
  product: Product;
}

const MINIMUM_IMAGE_COUNT: number = 0;

export function ProductImagesForm({
  product,
}: ProductImagesFormProps): React.JSX.Element {
  return (
    <ProductForm
      action={updateProductImages}
      hiddenFields={{ productId: product.id, storeId: product.storeId }}
      invalidRequestMessage="Use different addresses that start with http:// or https://."
      isCreation={false}
      submitLabel="Save images"
    >
      <TextListField
        addLabel="Add an image"
        hint="The addresses of the images, in the order shoppers see them."
        itemLabel="Image URL"
        items={product.images.map(
          ({ id, url }: ProductImage): ListFieldItem => ({
            id,
            text: url,
          }),
        )}
        label="Image URLs"
        maximumCount={MAXIMUM_IMAGES_PER_PRODUCT}
        maxLength={MAXIMUM_URL_LENGTH}
        minimumCount={MINIMUM_IMAGE_COUNT}
        name="imageUrls"
        type="url"
      />
    </ProductForm>
  );
}
