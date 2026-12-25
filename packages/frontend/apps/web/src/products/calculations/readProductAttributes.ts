import { readNullableFormText } from '../../common/calculations/readNullableFormText.ts';
import { type ProductAttributes } from '../models/ProductAttributes.ts';
import { readNonNegativeNumber } from './readNonNegativeNumber.ts';

export function readProductAttributes(
  formData: FormData,
): ProductAttributes | undefined {
  const height: number | null | undefined = readNonNegativeNumber(
    formData,
    'height',
  );
  const length: number | null | undefined = readNonNegativeNumber(
    formData,
    'length',
  );
  const weight: number | null | undefined = readNonNegativeNumber(
    formData,
    'weight',
  );
  const width: number | null | undefined = readNonNegativeNumber(
    formData,
    'width',
  );

  if (
    height === undefined ||
    length === undefined ||
    weight === undefined ||
    width === undefined
  ) {
    return undefined;
  }

  return {
    height,
    hsCode: readNullableFormText(formData, 'hsCode'),
    length,
    material: readNullableFormText(formData, 'material'),
    midCode: readNullableFormText(formData, 'midCode'),
    originCountry: readNullableFormText(formData, 'originCountry'),
    weight,
    width,
  };
}
