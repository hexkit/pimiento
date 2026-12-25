import { type ProductAttributes } from '@pimiento/backend-product-application';

import { type ProductAttributesMessage } from '../models/ProductAttributesMessage.js';

export function buildProductAttributesMessage(
  attributes: ProductAttributes,
): ProductAttributesMessage {
  return {
    height: attributes.height ?? undefined,
    hsCode: attributes.hsCode ?? undefined,
    length: attributes.length ?? undefined,
    material: attributes.material ?? undefined,
    midCode: attributes.midCode ?? undefined,
    originCountry: attributes.originCountry ?? undefined,
    weight: attributes.weight ?? undefined,
    width: attributes.width ?? undefined,
  };
}
