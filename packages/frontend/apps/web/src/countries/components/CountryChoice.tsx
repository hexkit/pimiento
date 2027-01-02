import { type StoreCountry } from '@pimiento/backend-http';

import { buildButtonClassName } from '../../common/calculations/buildButtonClassName.ts';
import { Alert } from '../../common/components/Alert.tsx';
import { SelectField } from '../../common/components/SelectField.tsx';
import { findCountryName } from '../../fulfillment/calculations/findCountryName.ts';
import { chooseCountry } from '../actions/chooseCountry.ts';
import { buildCountryChoices } from '../calculations/buildCountryChoices.ts';
import { type ShopperCountry } from '../models/ShopperCountry.ts';

interface CountryChoiceProps {
  shopperCountry: ShopperCountry;
  storeCountries: readonly StoreCountry[];
}

export function CountryChoice({
  shopperCountry: { storeCountry, unservedCountryCode },
  storeCountries,
}: CountryChoiceProps): React.JSX.Element {
  if (storeCountries.length === 0) {
    return (
      <Alert tone="info">
        <p>This store does not deliver anywhere yet.</p>
      </Alert>
    );
  }

  if (
    storeCountries.length === 1 &&
    storeCountry !== undefined &&
    unservedCountryCode === undefined
  ) {
    return (
      <p className="text-sm text-stone-600">
        {`This store delivers only to ${findCountryName(storeCountry.countryCode)}.`}
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {unservedCountryCode === undefined ? null : (
        <Alert tone="info">
          <p>
            {`This store does not deliver to ${findCountryName(unservedCountryCode)}. Choose a country it delivers to.`}
          </p>
        </Alert>
      )}
      <form
        action={chooseCountry}
        className="flex flex-wrap items-end gap-3"
        key={storeCountry?.countryCode ?? ''}
      >
        <div className="min-w-48 flex-1">
          <SelectField
            choices={[
              ...(storeCountry === undefined
                ? [{ label: 'Choose a country', value: '' }]
                : []),
              ...buildCountryChoices(storeCountries),
            ]}
            defaultValue={storeCountry?.countryCode ?? ''}
            label={
              storeCountry === undefined
                ? 'Choose your country to see the price'
                : 'Deliver to'
            }
            name="countryCode"
          />
        </div>
        <button className={buildButtonClassName('secondary')} type="submit">
          Use this country
        </button>
      </form>
    </div>
  );
}
