'use client';

import { type StockLocation } from '@pimiento/backend-http';

import { AddressRegionFields } from '../../common/components/AddressRegionFields.tsx';
import { FieldPair } from '../../common/components/FieldPair.tsx';
import { ItemForm } from '../../common/components/ItemForm.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { regionOptionsByCountry } from '../../common/data/regionOptionsByCountry.ts';
import { createStockLocation } from '../actions/createStockLocation.ts';
import { updateStockLocation } from '../actions/updateStockLocation.ts';
import { describeStockLocationFormFailure } from '../calculations/describeStockLocationFormFailure.ts';
import {
  MAXIMUM_ADDRESS_LINE_LENGTH,
  MAXIMUM_CITY_LENGTH,
  MAXIMUM_COMPANY_LENGTH,
  MAXIMUM_PHONE_LENGTH,
  MAXIMUM_POSTAL_CODE_LENGTH,
  MAXIMUM_STOCK_LOCATION_NAME_LENGTH,
} from '../models/fulfillmentAdministrationLimits.ts';

interface StockLocationFormProps {
  stockLocation?: StockLocation;
  storeId: string;
}

export function StockLocationForm({
  stockLocation,
  storeId,
}: StockLocationFormProps): React.JSX.Element {
  const isCreation: boolean = stockLocation === undefined;

  return (
    <ItemForm
      action={isCreation ? createStockLocation : updateStockLocation}
      describeFailure={describeStockLocationFormFailure}
      hiddenFields={
        stockLocation === undefined
          ? { storeId }
          : { stockLocationId: stockLocation.id, storeId }
      }
      isCreation={isCreation}
      renderFields={(): React.JSX.Element => (
        <>
          <TextField
            autoComplete="off"
            defaultValue={stockLocation?.name ?? ''}
            hint="1 to 128 characters, such as Bilbao warehouse."
            label="Stock location name"
            maxLength={MAXIMUM_STOCK_LOCATION_NAME_LENGTH}
            name="name"
            type="text"
          />
          <AddressRegionFields
            countryCode={stockLocation?.address.countryCode}
            countryFieldName="countryCode"
            provinceCode={stockLocation?.address.provinceCode ?? undefined}
            provinceFieldName="provinceCode"
            regionOptionsByCountry={regionOptionsByCountry}
          />
          <TextField
            autoComplete="off"
            defaultValue={stockLocation?.address.address1 ?? ''}
            label="Address"
            maxLength={MAXIMUM_ADDRESS_LINE_LENGTH}
            name="address1"
            type="text"
          />
          <TextField
            autoComplete="off"
            defaultValue={stockLocation?.address.address2 ?? ''}
            isRequired={false}
            label="Address, second line (optional)"
            maxLength={MAXIMUM_ADDRESS_LINE_LENGTH}
            name="address2"
            type="text"
          />
          <FieldPair>
            <TextField
              autoComplete="off"
              defaultValue={stockLocation?.address.city ?? ''}
              hint="Taxes may need it."
              isRequired={false}
              label="City (optional)"
              maxLength={MAXIMUM_CITY_LENGTH}
              name="city"
              type="text"
            />
            <TextField
              autoComplete="off"
              defaultValue={stockLocation?.address.postalCode ?? ''}
              hint="Taxes may need it."
              isRequired={false}
              label="Postal code (optional)"
              maxLength={MAXIMUM_POSTAL_CODE_LENGTH}
              name="postalCode"
              type="text"
            />
          </FieldPair>
          <FieldPair>
            <TextField
              autoComplete="off"
              defaultValue={stockLocation?.address.company ?? ''}
              isRequired={false}
              label="Company (optional)"
              maxLength={MAXIMUM_COMPANY_LENGTH}
              name="company"
              type="text"
            />
            <TextField
              autoComplete="off"
              defaultValue={stockLocation?.address.phone ?? ''}
              isRequired={false}
              label="Phone (optional)"
              maxLength={MAXIMUM_PHONE_LENGTH}
              name="phone"
              type="text"
            />
          </FieldPair>
        </>
      )}
      submitLabel={isCreation ? 'Create stock location' : 'Save stock location'}
    />
  );
}
