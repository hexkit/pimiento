import { type Tax, type TaxZone } from '@pimiento/backend-http';

import { CheckboxField } from '../../common/components/CheckboxField.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { taxEffectChoices } from '../data/taxEffectChoices.ts';
import { taxPlaceChoices } from '../data/taxPlaceChoices.ts';
import { taxRoundingLevelChoices } from '../data/taxRoundingLevelChoices.ts';
import { taxRoundingModeChoices } from '../data/taxRoundingModeChoices.ts';
import { ExplainedSelectField } from './ExplainedSelectField.tsx';
import { TaxNameField } from './TaxNameField.tsx';

interface TaxSettingsFieldsProps {
  tax?: Tax;
  taxZones: readonly TaxZone[];
}

export function TaxSettingsFields({
  tax,
  taxZones,
}: TaxSettingsFieldsProps): React.JSX.Element {
  return (
    <>
      <TaxNameField
        defaultValue={tax?.name ?? ''}
        hint="1 to 128 characters, such as Spanish VAT."
        label="Tax name"
      />
      <SelectField
        choices={taxZones.map(({ id, name }: TaxZone): SelectChoice => ({
          label: name,
          value: id,
        }))}
        {...(tax === undefined ? {} : { defaultValue: tax.taxZoneId })}
        hint="The places where the tax applies."
        label="Tax zone"
        name="taxZoneId"
      />
      <ExplainedSelectField
        choices={taxPlaceChoices}
        defaultValue={tax?.place ?? 'destination'}
        label="Which address decides?"
        name="place"
      />
      <ExplainedSelectField
        choices={taxEffectChoices}
        defaultValue={tax?.effect ?? 'charge'}
        label="What does it do to the price?"
        name="effect"
      />
      <ExplainedSelectField
        choices={taxRoundingLevelChoices}
        defaultValue={tax?.rounding.level ?? 'line'}
        label="What is rounded?"
        name="roundingLevel"
      />
      <ExplainedSelectField
        choices={taxRoundingModeChoices}
        defaultValue={tax?.rounding.mode ?? 'half-up'}
        label="How is it rounded?"
        name="roundingMode"
      />
      <CheckboxField
        isCheckedByDefault={tax?.isNeverIncluded ?? false}
        label="Always add it to the price, even when prices include tax, such as a fee shown apart"
        name="isNeverIncluded"
      />
    </>
  );
}
