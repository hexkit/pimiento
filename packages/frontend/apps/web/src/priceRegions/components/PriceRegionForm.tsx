'use client';

import { type Currency, type PriceRegion } from '@pimiento/backend-http';
import { useActionState } from 'react';

import { ActionForm } from '../../common/components/ActionForm.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { CheckboxField } from '../../common/components/CheckboxField.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';
import { createPriceRegion } from '../actions/createPriceRegion.ts';
import { updatePriceRegion } from '../actions/updatePriceRegion.ts';
import { describePriceRegionAdministrationFailure } from '../calculations/describePriceRegionAdministrationFailure.ts';
import { initialPriceRegionFormState } from '../data/initialPriceRegionFormState.ts';
import { MAXIMUM_PRICE_REGION_NAME_LENGTH } from '../models/priceRegionAdministrationLimits.ts';
import { PriceRegionCountryField } from './PriceRegionCountryField.tsx';

interface PriceRegionFormProps {
  currencies: readonly Currency[];
  priceRegion?: PriceRegion;
  storeId: string;
}

export function PriceRegionForm({
  currencies,
  priceRegion,
  storeId,
}: PriceRegionFormProps): React.JSX.Element {
  const [state, submit, isPending] = useActionState(
    priceRegion === undefined ? createPriceRegion : updatePriceRegion,
    initialPriceRegionFormState,
  );

  return (
    <ActionForm onAction={submit}>
      <input name="storeId" type="hidden" value={storeId} />
      {priceRegion === undefined ? null : (
        <input name="priceRegionId" type="hidden" value={priceRegion.id} />
      )}
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describePriceRegionAdministrationFailure(state.failureCode)}</p>
        </Alert>
      )}
      {state.savedName === undefined ? null : (
        <Alert tone="success">
          <p className="wrap-anywhere">
            {priceRegion === undefined ? 'Created' : 'Saved'} “{state.savedName}
            ”.
          </p>
        </Alert>
      )}
      <div className="space-y-4" key={state.savedCount}>
        <TextField
          autoComplete="off"
          defaultValue={priceRegion?.name ?? ''}
          hint="1 to 128 characters, such as Eurozone."
          label="Price region name"
          maxLength={MAXIMUM_PRICE_REGION_NAME_LENGTH}
          name="name"
          type="text"
        />
        <SelectField
          choices={currencies.map((currency: Currency): SelectChoice => ({
            label: `${currency.code} · ${currency.name}`,
            value: currency.code,
          }))}
          {...(priceRegion === undefined
            ? {}
            : { defaultValue: priceRegion.currencyCode })}
          hint="The currency of the prices in this region."
          label="Currency"
          name="currencyCode"
        />
        <PriceRegionCountryField
          countryCodes={priceRegion?.countryCodes ?? []}
        />
        <CheckboxField
          hint="Then shoppers pay the prices as written. Otherwise, the checkout adds the taxes to them."
          isCheckedByDefault={priceRegion?.pricesIncludeTax ?? true}
          label="The prices include taxes"
          name="pricesIncludeTax"
        />
      </div>
      <SubmitButton
        isPending={isPending}
        pendingLabel={priceRegion === undefined ? 'Creating…' : 'Saving…'}
      >
        {priceRegion === undefined
          ? 'Create price region'
          : 'Save price region'}
      </SubmitButton>
    </ActionForm>
  );
}
