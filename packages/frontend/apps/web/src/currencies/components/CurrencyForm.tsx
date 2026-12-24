'use client';

import { type Currency } from '@pimiento/backend-http';
import { useActionState } from 'react';

import { ActionForm } from '../../common/components/ActionForm.tsx';
import { Alert } from '../../common/components/Alert.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { SubmitButton } from '../../common/components/SubmitButton.tsx';
import { TextField } from '../../common/components/TextField.tsx';
import { createCurrency } from '../actions/createCurrency.ts';
import { updateCurrency } from '../actions/updateCurrency.ts';
import { describeCurrencyAdministrationFailure } from '../calculations/describeCurrencyAdministrationFailure.ts';
import { currencyDecimalDigitChoices } from '../data/currencyDecimalDigitChoices.ts';
import { initialCurrencyFormState } from '../data/initialCurrencyFormState.ts';
import {
  MAXIMUM_CURRENCY_CODE_LENGTH,
  MAXIMUM_CURRENCY_NAME_LENGTH,
  MAXIMUM_CURRENCY_SYMBOL_LENGTH,
} from '../models/currencyAdministrationLimits.ts';

interface CurrencyFormProps {
  currency?: Currency;
}

const DEFAULT_DECIMAL_DIGITS: number = 2;

export function CurrencyForm({
  currency,
}: CurrencyFormProps): React.JSX.Element {
  const [state, submit, isPending] = useActionState(
    currency === undefined ? createCurrency : updateCurrency,
    initialCurrencyFormState,
  );

  return (
    <ActionForm onAction={submit}>
      {state.failureCode === undefined ? null : (
        <Alert tone="error">
          <p>{describeCurrencyAdministrationFailure(state.failureCode)}</p>
        </Alert>
      )}
      {state.savedName === undefined ? null : (
        <Alert tone="success">
          <p>
            {currency === undefined ? 'Created' : 'Saved'} “{state.savedName}”.
          </p>
        </Alert>
      )}
      <div className="space-y-4" key={state.savedCount}>
        {currency === undefined ? (
          <TextField
            autoComplete="off"
            hint="1 to 32 lowercase letters, such as usd. It cannot be changed later."
            label="Code"
            maxLength={MAXIMUM_CURRENCY_CODE_LENGTH}
            name="code"
            type="text"
          />
        ) : (
          <input name="code" type="hidden" value={currency.code} />
        )}
        <TextField
          autoComplete="off"
          defaultValue={currency?.name ?? ''}
          hint="Such as US Dollar."
          label="Name"
          maxLength={MAXIMUM_CURRENCY_NAME_LENGTH}
          name="name"
          type="text"
        />
        <TextField
          autoComplete="off"
          defaultValue={currency?.symbol ?? ''}
          hint="Such as US$. No two currencies share a symbol."
          label="Symbol"
          maxLength={MAXIMUM_CURRENCY_SYMBOL_LENGTH}
          name="symbol"
          type="text"
        />
        <TextField
          autoComplete="off"
          defaultValue={currency?.nativeSymbol ?? ''}
          hint="The symbol where the currency is used, such as $."
          label="Native symbol"
          maxLength={MAXIMUM_CURRENCY_SYMBOL_LENGTH}
          name="nativeSymbol"
          type="text"
        />
        <SelectField
          choices={currencyDecimalDigitChoices}
          defaultValue={String(
            currency?.decimalDigits ?? DEFAULT_DECIMAL_DIGITS,
          )}
          hint="The digits after the decimal point that amounts usually have."
          label="Decimal digits"
          name="decimalDigits"
        />
      </div>
      <SubmitButton
        isPending={isPending}
        pendingLabel={currency === undefined ? 'Creating…' : 'Saving…'}
      >
        {currency === undefined ? 'Create currency' : 'Save currency'}
      </SubmitButton>
    </ActionForm>
  );
}
