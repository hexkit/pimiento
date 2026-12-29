import { type Currency } from '@pimiento/backend-http';

import { SelectField } from '../../common/components/SelectField.tsx';
import { type SelectChoice } from '../../common/models/SelectChoice.ts';

interface TaxCurrencyFieldProps {
  currencies: readonly Currency[];
  currencyCode: string | undefined;
  name: string;
}

export function TaxCurrencyField({
  currencies,
  currencyCode,
  name,
}: TaxCurrencyFieldProps): React.JSX.Element {
  const unlistedCodes: string[] = [currencyCode].filter(
    (code: string | undefined): code is string =>
      code !== undefined &&
      !currencies.some((currency: Currency): boolean => currency.code === code),
  );

  return (
    <SelectField
      choices={[
        ...unlistedCodes.map((code: string): SelectChoice => ({
          label: code,
          value: code,
        })),
        ...currencies.map((currency: Currency): SelectChoice => ({
          label: `${currency.code} · ${currency.name}`,
          value: currency.code,
        })),
      ]}
      {...(currencyCode === undefined ? {} : { defaultValue: currencyCode })}
      label="Currency"
      name={name}
    />
  );
}
