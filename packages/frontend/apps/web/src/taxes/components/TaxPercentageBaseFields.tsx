import { type TaxPercentageFormula } from '@pimiento/backend-http';

import { CheckboxField } from '../../common/components/CheckboxField.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { formatPercentage } from '../calculations/formatPercentage.ts';
import { MAXIMUM_TAX_TEXT_LENGTH } from '../models/taxAdministrationLimits.ts';
import { TaxNumberField } from './TaxNumberField.tsx';

interface TaxPercentageBaseFieldsProps {
  formula: TaxPercentageFormula | undefined;
}

export function TaxPercentageBaseFields({
  formula,
}: TaxPercentageBaseFieldsProps): React.JSX.Element {
  const baseMultiplier: TaxPercentageFormula['baseMultiplier'] =
    formula?.baseMultiplier ?? null;
  const deductionAttributeKey: string = formula?.deductionAttributeKey ?? '';
  const isRateIncludingItself: boolean = formula?.rateIncludesItself ?? false;

  return (
    <details
      open={
        baseMultiplier !== null ||
        deductionAttributeKey !== '' ||
        isRateIncludingItself
      }
    >
      <summary className="cursor-pointer text-sm font-semibold text-purple-700 hover:text-purple-900">
        Tax only part of the price
      </summary>
      <div className="mt-3 space-y-4">
        <TaxNumberField
          defaultValue={
            baseMultiplier === null ? '' : formatPercentage(baseMultiplier)
          }
          hint="Such as 50 to tax half of the price. Empty for the whole price."
          isRequired={false}
          kind="percentage"
          label="Taxed part of the price (%)"
          name="treatment.baseMultiplier"
        />
        <TextField
          autoComplete="off"
          defaultValue={deductionAttributeKey}
          hint="A detail of the item with an amount to subtract first, such as purchase_cost for used goods taxed on the margin. Empty for none."
          isRequired={false}
          label="Amount to subtract"
          maxLength={MAXIMUM_TAX_TEXT_LENGTH}
          name="treatment.deductionAttributeKey"
          type="text"
        />
        <CheckboxField
          isCheckedByDefault={isRateIncludingItself}
          label="The percentage is of the price with this tax already in it"
          name="treatment.rateIncludesItself"
        />
      </div>
    </details>
  );
}
