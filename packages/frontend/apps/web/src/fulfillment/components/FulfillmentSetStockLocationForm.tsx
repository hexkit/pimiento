'use client';

import {
  type FulfillmentSet,
  type StockLocation,
} from '@pimiento/backend-http';

import { ItemForm } from '../../common/components/ItemForm.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { changeFulfillmentSetStockLocation } from '../actions/changeFulfillmentSetStockLocation.ts';
import { buildStockLocationChoices } from '../calculations/buildStockLocationChoices.ts';
import { describeFulfillmentAdministrationFailure } from '../calculations/describeFulfillmentAdministrationFailure.ts';

interface FulfillmentSetStockLocationFormProps {
  fulfillmentSet: FulfillmentSet;
  stockLocations: readonly StockLocation[];
}

export function FulfillmentSetStockLocationForm({
  fulfillmentSet,
  stockLocations,
}: FulfillmentSetStockLocationFormProps): React.JSX.Element {
  return (
    <ItemForm
      action={changeFulfillmentSetStockLocation}
      describeFailure={describeFulfillmentAdministrationFailure}
      hiddenFields={{
        fulfillmentSetId: fulfillmentSet.id,
        storeId: fulfillmentSet.storeId,
      }}
      isCreation={false}
      renderFields={(): React.JSX.Element => (
        <SelectField
          choices={buildStockLocationChoices(stockLocations)}
          defaultValue={fulfillmentSet.stockLocationId}
          label="Stock location"
          name="stockLocationId"
        />
      )}
      submitLabel="Change stock location"
    />
  );
}
