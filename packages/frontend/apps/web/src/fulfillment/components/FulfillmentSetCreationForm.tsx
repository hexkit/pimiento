'use client';

import { type StockLocation } from '@pimiento/backend-http';

import { ItemForm } from '../../common/components/ItemForm.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { createFulfillmentSet } from '../actions/createFulfillmentSet.ts';
import { buildStockLocationChoices } from '../calculations/buildStockLocationChoices.ts';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';
import { MAXIMUM_FULFILLMENT_SET_NAME_LENGTH } from '../models/fulfillmentAdministrationLimits.ts';

interface FulfillmentSetCreationFormProps {
  stockLocations: readonly StockLocation[];
  storeId: string;
}

export function FulfillmentSetCreationForm({
  stockLocations,
  storeId,
}: FulfillmentSetCreationFormProps): React.JSX.Element {
  return (
    <ItemForm
      action={createFulfillmentSet}
      describeFailure={describeFulfillmentAdministrationFailure}
      hiddenFields={{ storeId }}
      isCreation
      renderFields={(): React.JSX.Element => (
        <>
          <TextField
            autoComplete="off"
            defaultValue=""
            hint="1 to 128 characters, such as Home delivery or Store pickup."
            label="Fulfillment set name"
            maxLength={MAXIMUM_FULFILLMENT_SET_NAME_LENGTH}
            name="name"
            type="text"
          />
          <SelectField
            choices={buildStockLocationChoices(stockLocations)}
            hint="Where its goods leave from."
            label="Stock location"
            name="stockLocationId"
          />
        </>
      )}
      submitLabel="Create fulfillment set"
    />
  );
}
