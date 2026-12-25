import { type ProductOptionValue } from '@pimiento/backend-http';

import { TextListField } from '../../common/components/TextListField.tsx';
import { type ListFieldItem } from '../../common/models/ListFieldItem.ts';
import {
  MAXIMUM_PRODUCT_OPTION_TEXT_LENGTH,
  MAXIMUM_VALUES_PER_PRODUCT_OPTION,
} from '../models/productAdministrationLimits.ts';

interface ProductOptionValuesFieldProps {
  idName?: string;
  name: string;
  values: readonly ProductOptionValue[];
}

const MINIMUM_VALUE_COUNT: number = 1;

export function ProductOptionValuesField({
  idName,
  name,
  values,
}: ProductOptionValuesFieldProps): React.JSX.Element {
  return (
    <TextListField
      addLabel="Add a value"
      hint="At least one, in the order shoppers see them, such as Small, Medium and Large."
      {...(idName === undefined ? {} : { idName })}
      itemLabel="Value"
      items={values.map(({ id, value }: ProductOptionValue): ListFieldItem => ({
        id,
        text: value,
      }))}
      label="Values"
      maximumCount={MAXIMUM_VALUES_PER_PRODUCT_OPTION}
      maxLength={MAXIMUM_PRODUCT_OPTION_TEXT_LENGTH}
      minimumCount={MINIMUM_VALUE_COUNT}
      name={name}
      type="text"
    />
  );
}
