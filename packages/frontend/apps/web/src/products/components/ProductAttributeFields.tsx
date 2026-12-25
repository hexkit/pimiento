import { TextField } from '../../common/components/TextField.tsx';
import {
  MAXIMUM_CUSTOMS_CODE_LENGTH,
  MAXIMUM_PRODUCT_MATERIAL_LENGTH,
} from '../models/productAdministrationLimits.ts';
import { type ProductAttributes } from '../models/ProductAttributes.ts';
import { OriginCountryField } from './OriginCountryField.tsx';

interface ProductAttributeFieldsProps {
  attributes: ProductAttributes | undefined;
}

interface MeasureField {
  label: string;
  name: 'height' | 'length' | 'weight' | 'width';
}

const MEASURE_FIELDS: readonly MeasureField[] = [
  { label: 'Weight', name: 'weight' },
  { label: 'Length', name: 'length' },
  { label: 'Height', name: 'height' },
  { label: 'Width', name: 'width' },
];

export function ProductAttributeFields({
  attributes,
}: ProductAttributeFieldsProps): React.JSX.Element {
  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-semibold text-stone-800">
        Attributes
      </legend>
      <p className="text-xs text-stone-500">
        All optional. Pimiento stores no unit, so use the same ones for every
        product.
      </p>
      <div className="grid gap-4 sm:grid-cols-2">
        {MEASURE_FIELDS.map(
          ({ label, name }: MeasureField): React.JSX.Element => (
            <TextField
              autoComplete="off"
              defaultValue={String(attributes?.[name] ?? '')}
              isRequired={false}
              key={name}
              label={label}
              min={0}
              name={name}
              step="any"
              type="number"
            />
          ),
        )}
      </div>
      <TextField
        autoComplete="off"
        defaultValue={attributes?.material ?? ''}
        isRequired={false}
        label="Material"
        maxLength={MAXIMUM_PRODUCT_MATERIAL_LENGTH}
        name="material"
        type="text"
      />
      <OriginCountryField countryCode={attributes?.originCountry ?? null} />
      <TextField
        autoComplete="off"
        defaultValue={attributes?.hsCode ?? ''}
        hint="The Harmonized System code, for customs."
        isRequired={false}
        label="HS code"
        maxLength={MAXIMUM_CUSTOMS_CODE_LENGTH}
        name="hsCode"
        type="text"
      />
      <TextField
        autoComplete="off"
        defaultValue={attributes?.midCode ?? ''}
        hint="The Manufacturer Identification code, for customs."
        isRequired={false}
        label="MID code"
        maxLength={MAXIMUM_CUSTOMS_CODE_LENGTH}
        name="midCode"
        type="text"
      />
    </fieldset>
  );
}
