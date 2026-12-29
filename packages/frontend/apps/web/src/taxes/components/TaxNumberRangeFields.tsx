import { type TaxDecimal, type TaxNumberRange } from '@pimiento/backend-http';

import { FieldPair } from '../../common/components/FieldPair.tsx';
import { formatPriceAmount } from '../../prices/calculations/formatPriceAmount.ts';
import { TaxNumberField } from './TaxNumberField.tsx';

interface TaxNumberRangeFieldsProps {
  path: string;
  range: TaxNumberRange;
}

function formatEnd(end: TaxDecimal | null): string {
  return end === null ? '' : formatPriceAmount(end);
}

export function TaxNumberRangeFields({
  path,
  range,
}: TaxNumberRangeFieldsProps): React.JSX.Element {
  return (
    <FieldPair>
      <TaxNumberField
        defaultValue={formatEnd(range.from)}
        hint="Included. Empty for no minimum."
        isRequired={false}
        kind="amount"
        label="From"
        name={`${path}.from`}
      />
      <TaxNumberField
        defaultValue={formatEnd(range.to)}
        hint="Not included. Empty for no maximum."
        isRequired={false}
        kind="amount"
        label="Under"
        name={`${path}.to`}
      />
    </FieldPair>
  );
}
