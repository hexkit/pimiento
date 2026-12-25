import { readFormTexts } from '../../common/calculations/readFormTexts.ts';
import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { readPrices } from '../../prices/calculations/readPrices.ts';
import { type Price } from '../../prices/models/Price.ts';
import { readFormText } from '../../users/calculations/readFormText.ts';
import { type ProductAttributes } from '../models/ProductAttributes.ts';
import { type ProductVariantFields } from '../models/ProductVariantFields.ts';
import { readNonNegativeNumber } from './readNonNegativeNumber.ts';
import { readProductAttributes } from './readProductAttributes.ts';

export function readProductVariantFields(
  formData: FormData,
): ProductVariantFields | undefined {
  const attributes: ProductAttributes | undefined =
    readProductAttributes(formData);
  const prices: Price[] | undefined = readPrices(formData);
  const rank: number | null | undefined = readNonNegativeNumber(
    formData,
    'rank',
  );

  if (attributes === undefined || prices === undefined || rank === undefined) {
    return undefined;
  }

  return {
    ...attributes,
    barcode: readNullableFormText(formData, 'barcode'),
    ean: readNullableFormText(formData, 'ean'),
    imageIds: readFormTexts(formData, 'imageIds'),
    optionValueIds: readFormTexts(formData, 'optionValueIds'),
    priceSet: { prices },
    ...(rank === null ? {} : { rank }),
    sku: readNullableFormText(formData, 'sku'),
    thumbnail: readNullableFormText(formData, 'thumbnail'),
    title: readFormText(formData, 'title'),
    upc: readNullableFormText(formData, 'upc'),
  };
}
